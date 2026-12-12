"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { callToolText } from "@/lib/mcp";
import type { ActionResult } from "@/types";

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function ticketId(formData: FormData): number | null {
  const value = Number(text(formData, "ticket_id"));
  return Number.isInteger(value) && value > 0 ? value : null;
}

export async function createTicketAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const title = text(formData, "title");
  const description = text(formData, "description");
  const categoryId = Number(text(formData, "category_id"));
  const priority = text(formData, "priority") || "medium";

  if (!title) {
    return { error: "Заполните заголовок заявки." };
  }
  if (!Number.isInteger(categoryId) || categoryId < 1) {
    return { error: "Выберите категорию заявки." };
  }

  const result = await callToolText("create_ticket", {
    title,
    description,
    category_id: categoryId,
    priority,
  });

  if (result.isError) {
    return { error: result.text || "MCP-сервер не смог создать заявку." };
  }

  revalidatePath("/tickets");
  revalidatePath("/");
  const match = result.text.match(/#(\d+)/);
  redirect(match ? `/tickets/${match[1]}` : "/tickets");
}

export async function assignEngineerAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = ticketId(formData);
  const engineerId = Number(text(formData, "engineer_id"));
  if (id === null) {
    return { error: "Некорректный идентификатор заявки." };
  }
  if (!Number.isInteger(engineerId) || engineerId < 1) {
    return { error: "Выберите инженера." };
  }

  const result = await callToolText("assign_engineer", {
    ticket_id: id,
    engineer_id: engineerId,
  });
  if (result.isError) {
    return { error: result.text || "Не удалось назначить инженера." };
  }

  revalidatePath(`/tickets/${id}`);
  revalidatePath("/tickets");
  return {};
}

export async function changeStatusAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = ticketId(formData);
  const newStatus = text(formData, "new_status");
  if (id === null) {
    return { error: "Некорректный идентификатор заявки." };
  }
  if (!newStatus) {
    return { error: "Выберите новый статус." };
  }

  const result = await callToolText("change_status", {
    ticket_id: id,
    new_status: newStatus,
  });
  if (result.isError) {
    return { error: result.text || "Не удалось изменить статус." };
  }

  revalidatePath(`/tickets/${id}`);
  revalidatePath("/tickets");
  return {};
}

export async function escalateTicketAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = ticketId(formData);
  if (id === null) {
    return { error: "Некорректный идентификатор заявки." };
  }

  const result = await callToolText("escalate_ticket", { ticket_id: id });
  if (result.isError) {
    return { error: result.text || "Не удалось эскалировать заявку." };
  }

  revalidatePath(`/tickets/${id}`);
  revalidatePath("/tickets");
  return {};
}

export async function closeTicketAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = ticketId(formData);
  if (id === null) {
    return { error: "Некорректный идентификатор заявки." };
  }
  if (text(formData, "confirm") !== "yes") {
    return {
      error: "Подтвердите закрытие заявки: отметьте поле подтверждения.",
    };
  }

  const result = await callToolText("close_ticket", { ticket_id: id });
  if (result.isError) {
    return { error: result.text || "MCP-сервер не смог закрыть заявку." };
  }

  revalidatePath("/tickets");
  revalidatePath("/");
  redirect("/tickets");
}
