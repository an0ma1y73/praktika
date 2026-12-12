import Link from "next/link";

import { friendlyMcpError, getTickets } from "@/lib/mcp";
import { REFERENCE } from "@/lib/reference";
import { formatDate } from "@/lib/ticket-status";
import type { Ticket } from "@/types";

import { PriorityBadge, StatusBadge } from "./status-badge";

export const dynamic = "force-dynamic";

type Filters = { status?: string; priority?: string };

function hrefWith(filters: Filters, patch: Filters): string {
  const next = { ...filters, ...patch };
  const params = new URLSearchParams();
  if (next.status) params.set("status", next.status);
  if (next.priority) params.set("priority", next.priority);
  const query = params.toString();
  return query ? `/tickets?${query}` : "/tickets";
}

function TicketRow({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className="flex flex-col gap-2 px-4 py-3 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-xs text-gray-400">
            #{String(ticket.id).padStart(3, "0")}
          </span>
          <h3 className="truncate text-sm font-medium text-gray-900">
            {ticket.title}
          </h3>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {ticket.category_name ?? "без категории"}
          {ticket.sla_hours !== null && ` · SLA ${ticket.sla_hours} ч`}
          {" · "}
          {ticket.engineer_name ?? "инженер не назначен"}
          {" · "}
          {formatDate(ticket.created_at)}
          {ticket.reaction_hours !== null &&
            ` · реакция ${ticket.reaction_hours} ч`}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <StatusBadge status={ticket.status} />
        <PriorityBadge priority={ticket.priority} />
      </div>
    </Link>
  );
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const status = typeof raw.status === "string" ? raw.status : undefined;
  const priority = typeof raw.priority === "string" ? raw.priority : undefined;
  const filters: Filters = { status, priority };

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Заявки</h1>
          <p className="mt-1 text-sm text-gray-600">
            {error
              ? "Не удалось прочитать данные из MCP."
              : `Показано ${visible.length} из ${tickets.length} записей.`}
          </p>
        </div>
        <Link href="/tickets/new" className="btn btn-primary">
          Создать заявку
        </Link>
      </div>

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-medium">Список заявок недоступен</p>
          <p className="mt-1">{error}</p>
        </div>
      ) : (
        <>
          <section className="panel">
            <div className="panel-head">
              <h2 className="text-sm font-semibold text-gray-800">Фильтры</h2>
              <span className="text-xs text-gray-500">
                найдено: {visible.length}
              </span>
            </div>
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-20 text-xs font-medium text-gray-500">
                  Статус
                </span>
                <Link
                  href={hrefWith(filters, { status: undefined })}
                  className={`chip ${status ? "" : "chip-active"}`}
                >
                  любой
                </Link>
                {REFERENCE.statuses.map((item) => (
                  <Link
                    key={item.value}
                    href={hrefWith(filters, { status: item.value })}
                    className={`chip ${status === item.value ? "chip-active" : ""}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-20 text-xs font-medium text-gray-500">
                  Приоритет
                </span>
                <Link
                  href={hrefWith(filters, { priority: undefined })}
                  className={`chip ${priority ? "" : "chip-active"}`}
                >
                  любой
                </Link>
                {REFERENCE.priorities.map((item) => (
                  <Link
                    key={item.value}
                    href={hrefWith(filters, { priority: item.value })}
                    className={`chip ${priority === item.value ? "chip-active" : ""}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              {status && !statusValues.includes(status) ? (
                <p className="text-xs text-red-700">
                  Неизвестный статус в фильтре.
                </p>
              ) : null}
              {priority && !priorityValues.includes(priority) ? (
                <p className="text-xs text-red-700">
                  Неизвестный приоритет в фильтре.
                </p>
              ) : null}
            </div>
          </section>

          <section className="panel overflow-hidden">
            <div className="panel-head">
              <h2 className="text-sm font-semibold text-gray-800">
                Список заявок
              </h2>
            </div>
            {visible.length === 0 ? (
              <p className="p-6 text-sm text-gray-600">
                Заявок с такими фильтрами нет.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {visible.map((ticket) => (
                  <TicketRow key={ticket.id} ticket={ticket} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
