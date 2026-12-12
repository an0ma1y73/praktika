"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { ActionResult } from "@/types";

import { closeTicketAction } from "../../actions";

export function CloseTicketForm({
  ticketId,
  title,
}: {
  ticketId: number;
  title: string;
}) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    closeTicketAction,
    {},
  );

  return (
    <form action={formAction} className="panel">
      <div className="panel-head">
        <h2 className="text-sm font-semibold text-red-800">
          Подтверждение закрытия
        </h2>
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <input type="hidden" name="ticket_id" value={ticketId} />
        {state.error ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            {state.error}
          </div>
        ) : null}
        <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm leading-6 text-gray-800">
          Будет закрыта заявка <strong>«{title}»</strong>. Это необратимая
          операция: изменить закрытую заявку через сервер уже нельзя.
        </p>
        <label className="flex items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800">
          <input
            type="checkbox"
            name="confirm"
            value="yes"
            required
            className="mt-0.5 h-4 w-4 accent-red-600"
          />
          <span>Подтверждаю закрытие и понимаю, что операция необратима.</span>
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} className="btn btn-danger">
            {pending ? "Закрываем…" : "Закрыть заявку"}
          </button>
          <Link href={`/tickets/${ticketId}`} className="btn btn-ghost">
            Отмена
          </Link>
        </div>
      </div>
    </form>
  );
}
