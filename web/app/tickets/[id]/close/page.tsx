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
      <div>
        <h1>Закрытие заявки</h1>
        <p className="error">Страница недоступна: {friendlyMcpError(cause)}</p>
        <p>
          <Link href="/tickets">К списку заявок</Link>
        </p>
      </div>
    );
  }

  if (!ticket) {
    notFound();
  }

  if (ticket.status === "closed") {
    return (
      <div>
        <p>
          <Link href={`/tickets/${ticket.id}`}>← К заявке</Link>
        </p>
        <h1>Заявка уже закрыта</h1>
        <p>Повторное закрытие сервер отклонит с понятной ошибкой.</p>
      </div>
    );
  }

  return (
    <div>
      <p>
        <Link href={`/tickets/${ticket.id}`}>← К заявке</Link>
      </p>
      <h1>Закрытие заявки #{ticket.id}</h1>
      <p className="muted">
        После закрытия заявку нельзя изменить через инструменты сервера.
      </p>
      <CloseTicketForm ticketId={ticket.id} title={ticket.title} />
    </div>
  );
}
