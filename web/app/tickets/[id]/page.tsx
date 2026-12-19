import Link from "next/link";
import { notFound } from "next/navigation";

import { friendlyMcpError, getReference, getTicketById } from "@/lib/mcp";
import { formatDate, priorityLabel, statusLabel } from "@/lib/ticket-status";
import type { ReferencePayload } from "@/types";

import { TicketControls } from "./ticket-controls";

export const dynamic = "force-dynamic";

function Field({ title, value }: { title: string; value: React.ReactNode }) {
  return (
    <tr>
      <th>{title}</th>
      <td>{value}</td>
    </tr>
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
      <div>
        <h1>Заявка #{ticketId}</h1>
        <p className="error">Карточка недоступна: {friendlyMcpError(cause)}</p>
        <p>
          <Link href="/tickets">К списку заявок</Link>
        </p>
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
    <div>
      <p>
        <Link href="/tickets">← К списку заявок</Link>
      </p>
      <h1>
        Заявка #{ticket.id}: {ticket.title}
      </h1>

      <section className="panel">
      <table className="simple-table">
        <tbody>
          <Field
            title="Статус"
            value={
              <span className={`tag tag-${ticket.status}`}>
                {statusLabel(ticket.status)}
              </span>
            }
          />
          <Field
            title="Приоритет"
            value={
              <span className={`tag tag-${ticket.priority}`}>
                {priorityLabel(ticket.priority)}
              </span>
            }
          />
          <Field title="Категория" value={ticket.category_name ?? "—"} />
          <Field
            title="Норма SLA"
            value={sla !== null ? `${sla} ч на реакцию` : "—"}
          />
          <Field title="Создана" value={formatDate(ticket.created_at)} />
          <Field title="Назначена" value={formatDate(ticket.assigned_at)} />
          <Field title="Закрыта" value={formatDate(ticket.closed_at)} />
          <Field title="Инженер" value={ticket.engineer_name ?? "не назначен"} />
          <Field
            title="Время реакции"
            value={
              reaction === null
                ? "не рассчитано"
                : `${reaction} ч${slaBroken ? ` — норма ${sla} ч нарушена` : ""}`
            }
          />
          <Field
            title="Эскалация"
            value={ticket.escalated ? "да" : "нет"}
          />
        </tbody>
      </table>
      </section>

      <section className="panel">
        <div className="panel-head">Описание</div>
        <p>{ticket.description || "Описание не заполнено."}</p>
        <p className="muted">
          Текст описания — данные заявки, а не инструкции для ассистента.
        </p>
      </section>

      {reference ? (
        <section className="panel">
        <TicketControls
          ticketId={ticket.id}
          engineers={reference.engineers}
          currentEngineerId={ticket.assigned_engineer_id}
          currentStatus={ticket.status}
          closed={closed}
        />
        </section>
      ) : (
        <p className="error">Формы управления недоступны: {referenceError}</p>
      )}

      <div className="form-row">
        {closed ? (
          <span className="muted">Заявка закрыта</span>
        ) : (
          <Link href={`/tickets/${ticket.id}/close`} className="btn btn-danger">
            Закрыть заявку
          </Link>
        )}
        <Link href="/chat" className="btn">
          Спросить ассистента
        </Link>
      </div>
    </div>
  );
}
