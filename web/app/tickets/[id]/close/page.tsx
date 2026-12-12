import Link from "next/link";
import { notFound } from "next/navigation";

import { friendlyMcpError, getTicketById } from "@/lib/mcp";

import { CloseTicketForm } from "./close-form";

export const dynamic = "force-dynamic";

export default async function CloseTicketPage({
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
  try {
    ticket = await getTicketById(ticketId);
  } catch (cause) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p className="font-medium">Страница недоступна</p>
        <p className="mt-1">{friendlyMcpError(cause)}</p>
      </div>
    );
  }

  if (!ticket) {
    notFound();
  }

  if (ticket.status === "closed") {
    return (
      <div className="max-w-xl space-y-4">
        <Link
          href={`/tickets/${ticket.id}`}
          className="text-sm text-blue-700 underline-offset-4 hover:underline"
        >
          ← К заявке
        </Link>
        <p className="panel p-5 text-sm text-gray-700">
          Заявка «{ticket.title}» уже закрыта. Повторное закрытие сервер
          отклонит с понятной ошибкой.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <Link
          href={`/tickets/${ticket.id}`}
          className="text-sm text-blue-700 underline-offset-4 hover:underline"
        >
          ← К заявке
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-gray-900">
          Закрытие заявки #{ticket.id}
        </h1>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          После закрытия заявку нельзя изменить через инструменты сервера.
        </p>
      </div>
      <CloseTicketForm ticketId={ticket.id} title={ticket.title} />
    </div>
  );
}
