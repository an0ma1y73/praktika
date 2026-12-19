"use client";

import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  type DynamicToolUIPart,
  type UIMessage,
} from "ai";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { NEEDS_APPROVAL } from "@/lib/approvals";
import type { PromptInfo } from "@/types";

const transport = new DefaultChatTransport({ api: "/api/chat" });

const TOOL_LABELS: Record<string, string> = {
  search_tickets: "Поиск заявок",
  get_ticket: "Карточка заявки",
  create_ticket: "Создание заявки",
  assign_engineer: "Назначение инженера",
  change_status: "Смена статуса",
  escalate_ticket: "Эскалация",
  close_ticket: "Закрытие заявки",
  get_currency_rate: "Курс валюты",
  get_engineer_load: "Нагрузка инженеров",
};

function toolLabel(name: string): string {
  return TOOL_LABELS[name] ?? name;
}

function formatJson(value: unknown): string {
  if (value === undefined) {
    return "";
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/**
 * MCP возвращает содержимое в поле content, ресурсы — в contents.
 * Показываем текст без изменений, чтобы отказ ToolError был виден дословно.
 */
function toolOutputText(output: unknown): string {
  if (typeof output === "string") {
    return output;
  }
  if (output && typeof output === "object") {
    const record = output as Record<string, unknown>;
    for (const key of ["content", "contents"]) {
      const value = record[key];
      if (Array.isArray(value)) {
        const text = value
          .map((item) =>
            item && typeof item === "object" && "text" in item
              ? String((item as { text: unknown }).text)
              : "",
          )
          .filter(Boolean)
          .join("\n");
        if (text) {
          return text;
        }
      }
    }
  }
  return formatJson(output);
}

function toolOutputIsError(output: unknown): boolean {
  return Boolean(
    output &&
      typeof output === "object" &&
      "isError" in output &&
      (output as { isError?: unknown }).isError === true,
  );
}

function StatePill({ children }: { children: React.ReactNode }) {
  return (
    <span className="state">{children}</span>
  );
}

function ApprovalState({
  part,
  onApprove,
  onDeny,
  disabled,
}: {
  part: DynamicToolUIPart;
  onApprove: (approvalId: string) => void;
  onDeny: (approvalId: string) => void;
  disabled: boolean;
}) {
  if (part.state === "approval-requested") {
    if (part.approval.isAutomatic) {
      return (
        <p className="muted">
          Автоматическая проверка подтверждения…
        </p>
      );
    }
    return (
      <div className="panel approval">
        <p><strong>Закрытие заявки необратимо.</strong> Подтвердите операцию.</p>
        {part.approval.requestReason && (
          <p className="muted">{part.approval.requestReason}</p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onApprove(part.approval.id)}
            className="btn btn-danger btn-sm"
          >
            Подтвердить закрытие
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onDeny(part.approval.id)}
            className="btn btn-sm"
          >
            Отказаться
          </button>
        </div>
      </div>
    );
  }

  if (part.state === "approval-responded") {
    return (
      <p className="muted">
        {part.approval.approved
          ? "Человек подтвердил операцию."
          : "Человек отказался. Операция не выполнена."}
      </p>
    );
  }

  if (part.state === "output-denied") {
    return (
      <p className="error">
        Человек отказался. Операция не выполнена.
      </p>
    );
  }

  return null;
}

function ToolCallCard({
  part,
  onApprove,
  onDeny,
  disabled,
}: {
  part: DynamicToolUIPart;
  onApprove: (approvalId: string) => void;
  onDeny: (approvalId: string) => void;
  disabled: boolean;
}) {
  const label = toolLabel(part.toolName);
  const dangerous = NEEDS_APPROVAL.includes(
    part.toolName as (typeof NEEDS_APPROVAL)[number],
  );
  const input = formatJson(part.input);
  const output =
    part.state === "output-available" ? toolOutputText(part.output) : "";
  const outputIsError =
    part.state === "output-available" && toolOutputIsError(part.output);

  return (
    <div className={dangerous ? "panel tool-card danger" : "panel tool-card"}>
      <div className="form-row">
        <span>{label}</span>
        {dangerous && <span className="muted">требует подтверждения</span>}
        <code className="muted">
          {part.toolName}
        </code>
        <StatePill>
          {part.state === "input-streaming" && "Аргументы"}
          {part.state === "input-available" && "Выполняется"}
          {part.state === "approval-requested" && "Нужно подтверждение"}
          {part.state === "approval-responded" &&
            (part.approval.approved ? "Одобрено" : "Отклонено")}
          {part.state === "output-available" &&
            (outputIsError ? "Отказ инструмента" : "Готово")}
          {part.state === "output-error" && "Ошибка"}
          {part.state === "output-denied" && "Отказ человека"}
        </StatePill>
      </div>

      {input && (
        <div className="mt-2">
          <p className="muted">Аргументы</p>
          <pre className="panel">
            {input}
          </pre>
        </div>
      )}

      <ApprovalState
        part={part}
        onApprove={onApprove}
        onDeny={onDeny}
        disabled={disabled}
      />

      {part.state === "input-streaming" && (
        <p className="muted">
          Модель формирует аргументы вызова…
        </p>
      )}
      {part.state === "input-available" && (
        <p className="muted">
          Инструмент выполняется на MCP-сервере…
        </p>
      )}

      {output && (
        <div className="mt-2">
          <p className="muted">
            {outputIsError ? "Отказ инструмента" : "Результат"}
          </p>
          <pre className="panel">{output}</pre>
        </div>
      )}

      {part.state === "output-error" && (
        <p className="error">
          {part.errorText}
        </p>
      )}
    </div>
  );
}

function PromptPanel({
  prompts,
  disabled,
  onSendPrompt,
}: {
  prompts: PromptInfo[];
  disabled: boolean;
  onSendPrompt: (prompt: PromptInfo, args: Record<string, string>) => void;
}) {
  const [openName, setOpenName] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});

  if (prompts.length === 0) {
    return null;
  }

  return (
    <div className="panel">
      <p className="">Промпты MCP</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {prompts.map((prompt) => {
          const hasArguments = prompt.arguments.length > 0;
          return (
            <button
              key={prompt.name}
              type="button"
              disabled={disabled}
              title={prompt.description}
              onClick={() => {
                if (!hasArguments) {
                  onSendPrompt(prompt, {});
                  return;
                }
                setOpenName(openName === prompt.name ? null : prompt.name);
                setValues(
                  Object.fromEntries(
                    prompt.arguments.map((argument) => [argument.name, ""]),
                  ),
                );
              }}
              className="btn btn-sm"
            >
              {prompt.title ?? prompt.name}
            </button>
          );
        })}
      </div>

      {openName &&
        (() => {
          const prompt = prompts.find((item) => item.name === openName);
          if (!prompt) {
            return null;
          }
          return (
            <form
              className="panel"
              onSubmit={(event) => {
                event.preventDefault();
                onSendPrompt(prompt, values);
                setOpenName(null);
              }}
            >
              {prompt.arguments.map((argument) => (
                <label key={argument.name} className="">
                  <span className="muted">
                    {argument.description ?? argument.name}
                    {argument.required ? " *" : ""}
                  </span>
                  <input
                    type="text"
                    value={values[argument.name] ?? ""}
                    onChange={(event) =>
                      setValues((current) => ({
                        ...current,
                        [argument.name]: event.target.value,
                      }))
                    }
                    required={argument.required}
                    placeholder="Любой"
                    className="field"
                  />
                </label>
              ))}
              <button
                type="submit"
                disabled={disabled}
                className="btn btn-primary btn-sm"
              >
                Собрать промпт и отправить
              </button>
            </form>
          );
        })()}
    </div>
  );
}

export default function Chat({ prompts }: { prompts: PromptInfo[] }) {
  const {
    messages,
    sendMessage,
    status,
    error,
    stop,
    addToolApprovalResponse,
    clearError,
  } = useChat<UIMessage>({
    transport,
    sendAutomaticallyWhen:
      lastAssistantMessageIsCompleteWithApprovalResponses,
  });

  const [input, setInput] = useState("");
  const [promptError, setPromptError] = useState<string | null>(null);
  const [promptBusy, setPromptBusy] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const busy = status === "submitted" || status === "streaming";
  const inputDisabled = busy;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  async function submit(text: string) {
    const trimmed = text.trim();
    if (!trimmed || inputDisabled) {
      return;
    }
    setPromptError(null);
    if (error) {
      clearError();
    }
    await sendMessage({ text: trimmed });
  }

  async function sendPrompt(prompt: PromptInfo, args: Record<string, string>) {
    if (inputDisabled) {
      return;
    }
    setPromptBusy(true);
    setPromptError(null);
    try {
      const response = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: prompt.name, arguments: args }),
      });
      const payload = (await response.json()) as {
        text?: string;
        error?: string;
      };
      if (!response.ok || typeof payload.text !== "string") {
        throw new Error(payload.error ?? "Не удалось собрать промпт.");
      }
      if (error) {
        clearError();
      }
      await sendMessage({ text: payload.text });
    } catch (cause) {
      setPromptError(
        cause instanceof Error
          ? cause.message
          : "Не удалось собрать промпт на сервере.",
      );
    } finally {
      setPromptBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input;
    setInput("");
    void submit(text);
  }

  return (
    <div className="">
      <div
        aria-live="polite"
        className="panel"
      >
        {messages.length === 0 && (
          <div className="">
            <p className="">
              Спросите о заявках или попросите изменить учёт
            </p>
            <p className="muted">
              Ассистент вызовет инструменты MCP и покажет каждый вызов: имя,
              аргументы и результат. Закрытие заявки требует вашего
              подтверждения.
            </p>
            <ul className="simple-list">
              <li>— «Покажи критические заявки»</li>
              <li>— «Создай заявку: не работает принтер в бухгалтерии»</li>
              <li>— «Назначь заявку #4 на Кузнецову»</li>
              <li>— «Сколько открытых заявок у Петрова?»</li>
              <li>— «Закрой заявку #2» (появится подтверждение)</li>
            </ul>
          </div>
        )}

        {messages.map((message) => (
          <article
            key={message.id}
            className={message.role === "user" ? "msg-user" : "panel"}
          >
            {message.role === "user" ? (
              <p className="whitespace-pre-wrap break-words">
                {message.parts
                  .map((part) => (part.type === "text" ? part.text : ""))
                  .join("")}
              </p>
            ) : (
              <div>
                {message.parts.map((part, index) => {
                  if (part.type === "text") {
                    return (
                      <p
                        key={`${message.id}-text-${index}`}
                        className="whitespace-pre-wrap"
                      >
                        {part.text}
                      </p>
                    );
                  }
                  if (part.type === "step-start") {
                    return index > 0 ? (
                      <hr
                        key={`${message.id}-step-${index}`}
                        className=""
                      />
                    ) : null;
                  }
                  if (part.type === "dynamic-tool") {
                    return (
                      <ToolCallCard
                        key={`${message.id}-${part.toolCallId}`}
                        part={part}
                        disabled={inputDisabled || promptBusy}
                        onApprove={(approvalId) => {
                          void addToolApprovalResponse({
                            id: approvalId,
                            approved: true,
                          });
                        }}
                        onDeny={(approvalId) => {
                          void addToolApprovalResponse({
                            id: approvalId,
                            approved: false,
                            reason: "Человек отказался в интерфейсе чата.",
                          });
                        }}
                      />
                    );
                  }
                  if (part.type === "reasoning") {
                    return null;
                  }
                  return null;
                })}
              </div>
            )}
          </article>
        ))}

        {busy && (
          <p className="muted">Ассистент отвечает…</p>
        )}
        <div ref={endRef} />
      </div>

      {(error || promptError) && (
        <p
          role="alert"
          className="error"
        >
          {promptError ?? error?.message}
        </p>
      )}

      <PromptPanel
        prompts={prompts}
        disabled={inputDisabled || promptBusy}
        onSendPrompt={(prompt, args) => {
          void sendPrompt(prompt, args);
        }}
      />

      <form onSubmit={handleSubmit} className="panel">
        <label htmlFor="chat-input" className="sr-only">
          Сообщение ассистенту
        </label>
        <textarea
          id="chat-input"
          rows={2}
          value={input}
          disabled={inputDisabled}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              const text = input;
              setInput("");
              void submit(text);
            }
          }}
          placeholder={
            inputDisabled
              ? "Дождитесь окончания ответа…"
              : "Например: покажи заявки в работе и предложи, кому назначить"
          }
          className="field"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={inputDisabled || promptBusy || !input.trim()}
            className="btn btn-primary"
          >
            Отправить
          </button>
          {busy && (
            <button
              type="button"
              onClick={() => void stop()}
              className="btn btn-ghost"
            >
              Остановить
            </button>
          )}
          <span className="muted">
            Enter — отправить, Shift+Enter — новая строка
          </span>
        </div>
      </form>
    </div>
  );
}
