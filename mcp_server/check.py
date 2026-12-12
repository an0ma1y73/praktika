"""Приёмочный клиент MCP-сервера заявок IT-отдела.

Проверяет авторизацию, инструменты, ресурсы, шаблон ресурса, промпт,
внешний сервис и расчёты. Запускается при работающем сервере:

    .\\.venv\\Scripts\\python.exe check.py
"""

from __future__ import annotations

import asyncio
import os
import sys

import httpx2
from dotenv import load_dotenv
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

load_dotenv()

URL = os.environ.get("MCP_URL", "http://127.0.0.1:8000/mcp")
TOKEN = os.environ.get("MCP_TOKEN", "").strip()

PASSED = 0
FAILED = 0


def ok(message: str) -> None:
    global PASSED
    PASSED += 1
    print(f"[OK] {message}")


def fail(message: str) -> None:
    global FAILED
    FAILED += 1
    print(f"[FAIL] {message}")


def text_of(result: object) -> str:
    items = getattr(result, "contents", None) or getattr(result, "content", None) or []
    parts = []
    for item in items:
        text = getattr(item, "text", None)
        if text:
            parts.append(text)
    return "\n".join(parts)


async def check_unauthorized() -> None:
    async with httpx2.AsyncClient(timeout=10) as client:
        response = await client.post(
            URL,
            json={
                "jsonrpc": "2.0",
                "id": 1,
                "method": "initialize",
                "params": {
                    "protocolVersion": "2025-11-25",
                    "capabilities": {},
                    "clientInfo": {"name": "check", "version": "1.0"},
                },
            },
            headers={"Accept": "application/json, text/event-stream"},
        )
    if response.status_code == 401:
        ok("запрос без токена получает 401")
    else:
        fail(f"без токена ожидался 401, получен {response.status_code}")


def ticket_id_from(text: str) -> int | None:
    for token in text.replace("#", " #").split():
        if token.startswith("#") and token[1:].isdigit():
            return int(token[1:])
    return None


async def check_authorized() -> None:
    headers = {"Authorization": f"Bearer {TOKEN}"}
    async with httpx2.AsyncClient(headers=headers, timeout=30) as http_client:
        async with streamable_http_client(URL, http_client=http_client) as (
            read_stream,
            write_stream,
        ):
            async with ClientSession(read_stream, write_stream) as session:
                info = await session.initialize()
                ok(
                    f"подключение к {info.server_info.name} "
                    f"{info.server_info.version}"
                )

                tools = await session.list_tools()
                names = sorted(tool.name for tool in tools.tools)
                if 6 <= len(names) <= 9:
                    ok(f"инструментов {len(names)}: {', '.join(names)}")
                else:
                    fail(f"ожидалось 6–9 инструментов, получено {len(names)}")

                destructive = [
                    tool.name
                    for tool in tools.tools
                    if tool.annotations and tool.annotations.destructive_hint
                ]
                if "close_ticket" in destructive:
                    ok(f"необратимые инструменты помечены: {', '.join(destructive)}")
                else:
                    fail(f"close_ticket не помечен destructiveHint: {destructive}")

                search = await session.call_tool(
                    "search_tickets", {"query": "1С", "limit": 5}
                )
                if "1С" in text_of(search):
                    ok("search_tickets находит заявку в SQLite")
                else:
                    fail(f"search_tickets не нашёл заявку: {text_of(search)}")

                empty = await session.call_tool(
                    "search_tickets", {"query": "нет такой заявки 12345"}
                )
                if text_of(empty) == "Заявки не найдены.":
                    ok("пустой поиск возвращает текст «Заявки не найдены.»")
                else:
                    fail(f"пустой поиск вернул неожиданный результат: {text_of(empty)}")

                by_status = await session.call_tool(
                    "search_tickets", {"status": "in_progress"}
                )
                by_status_text = text_of(by_status)
                if (
                    not by_status.is_error
                    and "монитор" in by_status_text
                    and "в работе" in by_status_text
                ):
                    ok("search_tickets фильтрует заявки по статусу")
                else:
                    fail(f"фильтр по статусу не сработал: {by_status_text}")

                by_priority = await session.call_tool(
                    "search_tickets", {"priority": "critical", "limit": 10}
                )
                by_priority_text = text_of(by_priority)
                if (
                    not by_priority.is_error
                    and "1С" in by_priority_text
                    and "Wi-Fi" in by_priority_text
                ):
                    ok("search_tickets фильтрует заявки по приоритету")
                else:
                    fail(f"фильтр по приоритету не сработал: {by_priority_text}")

                created = await session.call_tool(
                    "create_ticket",
                    {
                        "title": "Проверочная заявка",
                        "category_id": 2,
                        "description": "Временная запись, созданная check.py.",
                        "priority": "medium",
                    },
                )
                created_text = text_of(created)
                if created.is_error:
                    fail(f"create_ticket вернул ошибку: {created_text}")
                    return
                new_id = ticket_id_from(created_text)
                if new_id is None:
                    fail(f"create_ticket не вернул идентификатор: {created_text}")
                    return
                ok(f"create_ticket создал заявку #{new_id}")

                card = await session.call_tool("get_ticket", {"ticket_id": new_id})
                if "Проверочная заявка" in text_of(card):
                    ok("get_ticket возвращает карточку созданной заявки")
                else:
                    fail(f"get_ticket не вернул заявку: {text_of(card)}")

                assigned = await session.call_tool(
                    "assign_engineer", {"ticket_id": new_id, "engineer_id": 2}
                )
                assigned_text = text_of(assigned)
                if (
                    not assigned.is_error
                    and "Петров" in assigned_text
                    and "Время реакции" in assigned_text
                ):
                    ok("assign_engineer назначает инженера и считает время реакции")
                else:
                    fail(f"назначение инженера не сработало: {assigned_text}")

                changed = await session.call_tool(
                    "change_status",
                    {"ticket_id": new_id, "new_status": "in_progress"},
                )
                if not changed.is_error and "в работе" in text_of(changed):
                    ok("change_status меняет статус заявки")
                else:
                    fail(f"change_status не обновил заявку: {text_of(changed)}")

                escalated = await session.call_tool(
                    "escalate_ticket", {"ticket_id": new_id}
                )
                if not escalated.is_error and "эскалирована" in text_of(escalated):
                    ok("escalate_ticket эскалирует заявку")
                else:
                    fail(f"эскалация не сработала: {text_of(escalated)}")

                load = await session.call_tool(
                    "get_engineer_load", {"engineer_id": 2}
                )
                load_text = text_of(load)
                if (
                    not load.is_error
                    and "Петров" in load_text
                    and f"#{new_id}" in load_text
                    and "открытых заявок —" in load_text
                ):
                    ok("get_engineer_load считает открытые заявки на инженера")
                else:
                    fail(f"нагрузка инженера посчитана неверно: {load_text}")

                bad = await session.call_tool("get_ticket", {"ticket_id": 999999})
                if bad.is_error and "не найдена" in text_of(bad):
                    ok("get_ticket возвращает ToolError по-русски")
                else:
                    fail(f"get_ticket не вернул ожидаемую ошибку: {text_of(bad)}")

                closed = await session.call_tool(
                    "close_ticket", {"ticket_id": new_id}
                )
                if not closed.is_error and "закрыта безвозвратно" in text_of(closed):
                    ok("close_ticket закрывает заявку")
                else:
                    fail(f"close_ticket не закрыл заявку: {text_of(closed)}")

                closed_again = await session.call_tool(
                    "close_ticket", {"ticket_id": new_id}
                )
                if closed_again.is_error and "уже закрыта" in text_of(closed_again):
                    ok("повторное закрытие возвращает ToolError по-русски")
                else:
                    fail(f"повторное закрытие не отклонено: {text_of(closed_again)}")

                resources = await session.list_resources()
                uris = {str(resource.uri) for resource in resources.resources}
                if "tickets://list" in uris:
                    ok("ресурс tickets://list доступен")
                else:
                    fail(f"не найден обязательный ресурс tickets://list: {uris}")
                if "tickets://categories" in uris:
                    ok("ресурс tickets://categories доступен")
                else:
                    fail(f"не найден ресурс tickets://categories: {uris}")

                templates = await session.list_resource_templates()
                template_uris = {
                    template.uri_template for template in templates.resource_templates
                }
                if "tickets://tickets/{ticket_id}" in template_uris:
                    ok("шаблон ресурса tickets://tickets/{ticket_id} зарегистрирован")
                else:
                    fail(f"шаблон ресурса заявки не найден: {template_uris}")

                listing = await session.read_resource("tickets://list")
                if "Монитор" in text_of(listing):
                    ok("ресурс списка отдаёт заявки")
                else:
                    fail(f"ресурс списка пуст: {text_of(listing)}")

                card_resource = await session.read_resource("tickets://tickets/2")
                if "1С" in text_of(card_resource):
                    ok("шаблон ресурса отдаёт карточку заявки")
                else:
                    fail(f"карточка заявки не прочитана: {text_of(card_resource)}")

                categories = await session.read_resource("tickets://categories")
                if (
                    "Оборудование" in text_of(categories)
                    and "sla_hours" in text_of(categories)
                ):
                    ok("ресурс справочника отдаёт категории и SLA")
                else:
                    fail(f"справочник прочитан неверно: {text_of(categories)}")

                prompts = await session.list_prompts()
                prompt_names = {prompt.name for prompt in prompts.prompts}
                if prompt_names == {"triage_ticket"}:
                    ok("промпт triage_ticket доступен")
                else:
                    fail(f"ожидался только triage_ticket, получены: {prompt_names}")

                prompt = await session.get_prompt(
                    "triage_ticket", {"ticket_id": "3"}
                )
                prompt_text = "\n".join(
                    message.content.text
                    for message in prompt.messages
                    if getattr(message.content, "text", None)
                )
                if "#3" in prompt_text and "Сеть" in prompt_text:
                    ok("промпт triage_ticket подставляет аргумент")
                else:
                    fail(f"промпт не содержит переданный аргумент: {prompt_text}")

                external = await session.call_tool(
                    "get_currency_rate", {"currency": "USD", "amount": 10}
                )
                if external.is_error:
                    fail(f"внешний сервис вернул ошибку: {text_of(external)}")
                elif "Курс USD к RUB" in text_of(external):
                    ok("get_currency_rate получает данные внешнего сервиса")
                else:
                    fail(f"внешний сервис вернул неожиданный результат: {text_of(external)}")


async def main() -> int:
    if not TOKEN:
        print("Не задан MCP_TOKEN (см. .env.example).")
        return 2
    print(f"Проверяю {URL}")
    await check_unauthorized()
    await check_authorized()
    print(f"\nИтого: успешно {PASSED}, ошибок {FAILED}")
    return 0 if FAILED == 0 else 1


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
