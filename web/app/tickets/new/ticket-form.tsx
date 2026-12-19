"use client";

import { useActionState } from "react";

import { REFERENCE } from "@/lib/reference";
import type { ActionResult } from "@/types";

import { createTicketAction } from "../actions";

export function TicketForm() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createTicketAction,
    {},
  );

  return (
    <form action={formAction} className="panel">
      {state.error && <p className="error">{state.error}</p>}

      <label htmlFor="title" className="field-label">
        Заголовок *
      </label>
      <input
        id="title"
        name="title"
        required
        maxLength={300}
        className="field"
        style={{ width: "100%" }}
      />

      <label htmlFor="description" className="field-label">
        Описание
      </label>
      <textarea
        id="description"
        name="description"
        rows={5}
        maxLength={2000}
        className="field"
      />

      <label htmlFor="category_id" className="field-label">
        Категория *
      </label>
      <select
        id="category_id"
        name="category_id"
        required
        defaultValue=""
        className="field"
      >
        <option value="" disabled>
          Выберите категорию
        </option>
        {REFERENCE.categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name} (SLA {category.sla_hours} ч)
          </option>
        ))}
      </select>

      <label htmlFor="priority" className="field-label">
        Приоритет
      </label>
      <select id="priority" name="priority" defaultValue="medium" className="field">
        {REFERENCE.priorities.map((priority) => (
          <option key={priority.value} value={priority.value}>
            {priority.label}
          </option>
        ))}
      </select>

      <div className="form-row">
        <button type="submit" disabled={pending} className="btn btn-primary">
          {pending ? "Создаём…" : "Создать заявку"}
        </button>
        <span className="muted">Данные отправляются на MCP-сервер.</span>
      </div>
    </form>
  );
}
