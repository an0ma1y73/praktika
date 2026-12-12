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
  return (
    <p
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-800"
    >
      {error}
    </p>
  );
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
    return (
      <section className="panel p-4">
        <h2 className="text-sm font-semibold text-gray-800">
          Изменения заблокированы
        </h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Заявка закрыта. Изменить её через инструменты сервера уже нельзя.
        </p>
      </section>
    );
  }

  const statusOptions = REFERENCE.statuses.filter(
    (item) =>
      item.value !== "closed" &&
      item.value !== "new" &&
      item.value !== currentStatus,
  );

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <form action={assignAction} className="panel">
        <div className="panel-head">
          <h2 className="text-sm font-semibold text-gray-800">
            Назначить инженера
          </h2>
        </div>
        <div className="space-y-3 p-4">
          <input type="hidden" name="ticket_id" value={ticketId} />
          <select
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
          <ErrorText error={assignState.error} />
          <button
            type="submit"
            disabled={assignPending}
            className="btn btn-primary"
          >
            {assignPending ? "Назначаем…" : "Назначить"}
          </button>
        </div>
      </form>

      <form action={statusAction} className="panel">
        <div className="panel-head">
          <h2 className="text-sm font-semibold text-gray-800">
            Сменить статус
          </h2>
        </div>
        <div className="space-y-3 p-4">
          <input type="hidden" name="ticket_id" value={ticketId} />
          <select name="new_status" required defaultValue="" className="field">
            <option value="" disabled>
              Выберите новый статус
            </option>
            {statusOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <ErrorText error={statusState.error} />
          <button
            type="submit"
            disabled={statusPending}
            className="btn btn-primary"
          >
            {statusPending ? "Меняем…" : "Сменить статус"}
          </button>
        </div>
      </form>

      <form
        action={escalateAction}
        className="rounded-md border border-amber-200 bg-amber-50 p-4 md:col-span-2"
      >
        <h2 className="text-sm font-semibold text-amber-900">Эскалация</h2>
        <p className="mt-1 text-sm text-amber-800">
          Переводит заявку в статус «Эскалирована» и помечает её для
          руководства.
        </p>
        <input type="hidden" name="ticket_id" value={ticketId} />
        <div className="mt-3 space-y-3">
          <ErrorText error={escalateState.error} />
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
        </div>
      </form>
    </section>
  );
}
