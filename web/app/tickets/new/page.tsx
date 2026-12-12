import Link from "next/link";

import { REFERENCE } from "@/lib/reference";

import { TicketForm } from "./ticket-form";

export default function NewTicketPage() {
  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <Link
          href="/tickets"
          className="text-sm text-blue-700 underline-offset-4 hover:underline"
        >
          ← К списку заявок
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-gray-900">
          Новая заявка
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          После отправки формы Server Action вызовет инструмент create_ticket,
          а норма SLA подставится из выбранной категории.
        </p>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2 className="text-sm font-semibold text-gray-800">Данные заявки</h2>
        </div>
        <div className="p-4 sm:p-5">
          <TicketForm />
        </div>
      </section>

      <p className="text-xs leading-5 text-gray-500">
        Категории и нормы SLA:{" "}
        {REFERENCE.categories
          .map((category) => `${category.name} — ${category.sla_hours} ч`)
          .join(" · ")}
      </p>
    </div>
  );
}
