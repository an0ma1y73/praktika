import Link from "next/link";

import { friendlyMcpError, getTickets } from "@/lib/mcp";
import { REFERENCE } from "@/lib/reference";
import { formatDate, priorityLabel, statusLabel } from "@/lib/ticket-status";
import type { Ticket } from "@/types";

export const dynamic = "force-dynamic";

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const status = typeof raw.status === "string" ? raw.status : undefined;
  const priority = typeof raw.priority === "string" ? raw.priority : undefined;

  let tickets: Ticket[] = [];
  let error: string | null = null;

  try {
    tickets = await getTickets();
  } catch (cause) {
    error = friendlyMcpError(cause);
  }

  const statusValues = REFERENCE.statuses.map((item) => item.value);
  const priorityValues = REFERENCE.priorities.map((item) => item.value);
  const visible = tickets.filter(
    (ticket) =>
      (!status || ticket.status === status) &&
      (!priority || ticket.priority === priority),
  );

  const invalidFilter =
    (status && !statusValues.includes(status)) ||
    (priority && !priorityValues.includes(priority));

  return (
    <div>
      <h1>Заявки</h1>
      <p>
        <Link href="/tickets/new" className="btn btn-primary">Создать заявку</Link>
      </p>
      {error ? (
        <p className="error">Список заявок недоступен: {error}</p>
      ) : (
        <p className="muted">
          Показано {visible.length} из {tickets.length} записей.
        </p>
      )}
      {invalidFilter && <p className="error">Неизвестное значение фильтра.</p>}

      <section className="panel">
        <div className="panel-head">Фильтры</div>
        <form method="get" action="/tickets">
        <div className="form-row">
          <label htmlFor="status">Статус</label>
          <select
            id="status"
            name="status"
            defaultValue={status ?? ""}
            className="field"
          >
            <option value="">любой</option>
            {REFERENCE.statuses.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <label htmlFor="priority">Приоритет</label>
          <select
            id="priority"
            name="priority"
            defaultValue={priority ?? ""}
            className="field"
          >
            <option value="">любой</option>
            {REFERENCE.priorities.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">
            Показать
          </button>
        </div>
        </form>
      </section>

      {!error &&
        (visible.length === 0 ? (
          <p>Заявок с такими фильтрами нет.</p>
        ) : (
          <section className="panel">
          <table className="simple-table">
            <thead>
              <tr>
                <th>№</th>
                <th>Заявка</th>
                <th>Категория / SLA</th>
                <th>Инженер</th>
                <th>Реакция</th>
                <th>Статус</th>
                <th>Приоритет</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((ticket) => (
                <tr key={ticket.id}>
                  <td>{ticket.id}</td>
                  <td>
                    <Link href={`/tickets/${ticket.id}`}>{ticket.title}</Link>
                    <br />
                    <span className="muted">{formatDate(ticket.created_at)}</span>
                  </td>
                  <td>
                    {ticket.category_name ?? "—"}
                    {ticket.sla_hours !== null && ` (${ticket.sla_hours} ч)`}
                  </td>
                  <td>{ticket.engineer_name ?? "не назначен"}</td>
                  <td>
                    {ticket.reaction_hours === null
                      ? "—"
                      : `${ticket.reaction_hours} ч`}
                  </td>
                  <td>
                    <span className={`tag tag-${ticket.status}`}>
                      {statusLabel(ticket.status)}
                    </span>
                  </td>
                  <td>
                    <span className={`tag tag-${ticket.priority}`}>
                      {priorityLabel(ticket.priority)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </section>
        ))}
    </div>
  );
}
