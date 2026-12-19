"use client";

import { useActionState } from "react";

import { REFERENCE } from "@/lib/reference";
import type { ActionResult, Engineer } from "@/types";

import {
  assignEngineerAction,
  changeStatusAction,
  escalateTicketAction,
} from "../actions";

function ErrorText({ error }: { error?: string }) {
  if (!error) {
    return null;
  }
  return <p className="error">{error}</p>;
}

export function TicketControls({
  ticketId,
  engineers,
  currentEngineerId,
  currentStatus,
  closed,
}: {
  ticketId: number;
  engineers: Engineer[];
  currentEngineerId: number | null;
  currentStatus: string;
  closed: boolean;
}) {
  const [assignState, assignAction, assignPending] = useActionState<
    ActionResult,
    FormData
  >(assignEngineerAction, {});
  const [statusState, statusAction, statusPending] = useActionState<
    ActionResult,
    FormData
  >(changeStatusAction, {});
  const [escalateState, escalateAction, escalatePending] = useActionState<
    ActionResult,
    FormData
  >(escalateTicketAction, {});

  if (closed) {
    return <p className="muted">Заявка закрыта, изменения заблокированы.</p>;
  }

  const statusOptions = REFERENCE.statuses.filter(
    (item) =>
      item.value !== "closed" &&
      item.value !== "new" &&
      item.value !== currentStatus,
  );

  return (
    <div>
      <h2>Управление заявкой</h2>

      <form action={assignAction}>
        <input type="hidden" name="ticket_id" value={ticketId} />
        <div className="form-row">
          <label htmlFor="engineer_id">Инженер</label>
          <select
            id="engineer_id"
            name="engineer_id"
            defaultValue={currentEngineerId ?? ""}
            required
            className="field"
          >
            <option value="" disabled>
              Выберите инженера
            </option>
            {engineers.map((engineer) => (
              <option key={engineer.id} value={engineer.id}>
                {engineer.name} ({engineer.specialization})
              </option>
            ))}
          </select>
          <button type="submit" disabled={assignPending} className="btn btn-primary">
            {assignPending ? "Назначаем…" : "Назначить"}
          </button>
        </div>
        <ErrorText error={assignState.error} />
      </form>

      <form action={statusAction}>
        <input type="hidden" name="ticket_id" value={ticketId} />
        <div className="form-row">
          <label htmlFor="new_status">Новый статус</label>
          <select
            id="new_status"
            name="new_status"
            required
            defaultValue=""
            className="field"
          >
            <option value="" disabled>
              Выберите статус
            </option>
            {statusOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <button type="submit" disabled={statusPending} className="btn btn-primary">
            {statusPending ? "Меняем…" : "Сменить статус"}
          </button>
        </div>
        <ErrorText error={statusState.error} />
      </form>

      <form action={escalateAction}>
        <input type="hidden" name="ticket_id" value={ticketId} />
        <div className="form-row">
          <button
            type="submit"
            disabled={escalatePending || currentStatus === "escalated"}
            className="btn btn-warning"
          >
            {currentStatus === "escalated"
              ? "Уже эскалирована"
              : escalatePending
                ? "Эскалируем…"
                : "Эскалировать"}
          </button>
          <span className="muted">
            Передаёт заявку руководству и меняет статус на «Эскалирована».
          </span>
        </div>
        <ErrorText error={escalateState.error} />
      </form>
    </div>
  );
}
