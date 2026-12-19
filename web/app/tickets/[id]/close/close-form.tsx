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
      <input type="hidden" name="ticket_id" value={ticketId} />
      {state.error && <p className="error">{state.error}</p>}

      <p>
        Будет закрыта заявка <strong>«{title}»</strong>. Операция необратима:
        изменить закрытую заявку через сервер уже нельзя.
      </p>

      <label>
        <input type="checkbox" name="confirm" value="yes" required /> Подтверждаю
        закрытие
      </label>

      <div className="form-row">
        <button type="submit" disabled={pending} className="btn btn-danger">
          {pending ? "Закрываем…" : "Закрыть заявку"}
        </button>
        <Link href={`/tickets/${ticketId}`} className="btn">
          Отмена
        </Link>
      </div>
    </form>
  );
}
