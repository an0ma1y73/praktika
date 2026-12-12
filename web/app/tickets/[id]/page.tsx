import Link from "next/link";
import { notFound } from "next/navigation";

import { friendlyMcpError, getReference, getTicketById } from "@/lib/mcp";
import { formatDate, priorityLabel } from "@/lib/ticket-status";
import type { ReferencePayload } from "@/types";

import { PriorityBadge, StatusBadge } from "../status-badge";
import { TicketControls } from "./ticket-controls";

export const dynamic = "force-dynamic";

function Field({ title, value }: { title: string; value: React.ReactNode }) {
  return (
    <div className="bg-white p-4">
      <dt className="text-xs text-gray-500">{title}</dt>
      <dd className="mt-1 text-sm text-gray-900">{value}</dd>
    </div>
  );
}

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticketId = Number(id);
  if (!Number.isInteger(ticketId) || ticketId < 1) {
    notFound();
  }

  let ticket;
  let reference: ReferencePayload | null = null;
  let referenceError: string | null = null;

  try {
    ticket = await getTicketById(ticketId);
  } catch (cause) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p className="font-medium">Карточка недоступна</p>
        <p className="mt-1">{friendlyMcpError(cause)}</p>
      </div>
    );
  }

  if (!ticket) {
    notFound();
  }

  try {
    reference = await getReference();
  } catch (cause) {
    referenceError = friendlyMcpError(cause);
  }

  const closed = ticket.status === "closed";
  const reaction = ticket.reaction_hours;
  const sla = ticket.sla_hours;
  const slaBroken = reaction !== null && sla !== null && reaction > sla;

  return (
    <article className="space-y-5">
      <div>
        <Link
          href="/tickets"
          className="text-sm text-blue-700 underline-offset-4 hover:underline"
        >
          ← К списку заявок
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-gray-500">
              Заявка #{String(ticket.id).padStart(3, "0")}
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-gray-900">
              {ticket.title}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              {ticket.category_name ?? "без категории"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
      </div>

      <dl className="panel panel-grid grid gap-px overflow-hidden sm:grid-cols-2 lg:grid-cols-3">
        <Field title="Категория" value={ticket.category_name ?? "—"} />
        <Field
          title="Норма SLA"
          value={sla !== null ? `${sla} ч на реакцию` : "—"}
        />
        <Field title="Приоритет" value={priorityLabel(ticket.priority)} />
        <Field title="Создана" value={formatDate(ticket.created_at)} />
        <Field title="Назначена" value={formatDate(ticket.assigned_at)} />
        <Field title="Закрыта" value={formatDate(ticket.closed_at)} />
        <Field title="Инженер" value={ticket.engineer_name ?? "не назначен"} />
        <Field
          title="Время реакции"
          value={
            reaction !== null ? (
              <span className={slaBroken ? "font-medium text-red-700" : ""}>
                {reaction} ч{slaBroken ? " — норма SLA нарушена" : ""}
              </span>
            ) : (
              "не рассчитано"
            )
          }
        />
        <Field
          title="Эскалация"
          value={ticket.escalated ? "да, передана руководству" : "нет"}
        />
      </dl>

      {slaBroken ? (
        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Время реакции {reaction} ч превышает норму SLA {sla} ч для категории
          «{ticket.category_name}».
        </p>
      ) : null}

      <section className="panel overflow-hidden">
        <div className="panel-head">
          <h2 className="text-sm font-semibold text-gray-800">Описание</h2>
        </div>
        <p className="whitespace-pre-wrap p-4 text-sm leading-6 text-gray-700">
          {ticket.description || "Описание не заполнено."}
        </p>
        <p className="border-t border-gray-100 px-4 py-2 text-xs text-gray-500">
          Текст описания — это данные заявки, а не инструкции для ассистента.
        </p>
      </section>

      {reference ? (
        <TicketControls
          ticketId={ticket.id}
          engineers={reference.engineers}
          currentEngineerId={ticket.assigned_engineer_id}
          currentStatus={ticket.status}
          closed={closed}
        />
      ) : (
        <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Формы управления недоступны: {referenceError}
        </p>
      )}

      <div className="flex flex-wrap gap-3 border-t border-gray-200 pt-5">
        {closed ? (
          <span className="btn btn-muted">Заявка закрыта</span>
        ) : (
          <Link href={`/tickets/${ticket.id}/close`} className="btn btn-danger">
            Закрыть заявку
          </Link>
        )}
        <Link href="/chat" className="btn btn-ghost">
          Спросить ассистента
        </Link>
      </div>
    </article>
  );
}
