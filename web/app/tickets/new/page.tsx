import Link from "next/link";

import { REFERENCE } from "@/lib/reference";

import { TicketForm } from "./ticket-form";

export default function NewTicketPage() {
  return (
    <div>
      <p>
        <Link href="/tickets">← К списку заявок</Link>
      </p>
      <h1>Новая заявка</h1>
      <p className="muted">
       Server Action вызовет инструмент create_ticket, норма SLA возьмётся из
        выбранной категории.
      </p>

      <TicketForm />

      <p className="muted">
        Категории и нормы SLA:{" "}
        {REFERENCE.categories
          .map((category) => `${category.name} — ${category.sla_hours} ч`)
          .join(" · ")}
      </p>
    </div>
  );
}
