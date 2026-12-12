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
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {state.error}
        </div>
      ) : null}

      <div>
        <label htmlFor="title" className="field-label">
          Заголовок <span className="text-red-600">*</span>
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={300}
          placeholder="Например: не включается монитор"
          className="field mt-1.5"
        />
      </div>

      <div>
        <label htmlFor="description" className="field-label">
          Описание
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          maxLength={2000}
          placeholder="Что произошло, на каком рабочем месте, что уже пробовали"
          className="field mt-1.5"
        />
        <p className="mt-1 text-xs text-gray-500">
          Описание сохраняется как данные заявки. Ассистент не выполняет команды
          из текста.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category_id" className="field-label">
            Категория <span className="text-red-600">*</span>
          </label>
          <select
            id="category_id"
            name="category_id"
            required
            defaultValue=""
            className="field mt-1.5"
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
        </div>

        <div>
          <label htmlFor="priority" className="field-label">
            Приоритет
          </label>
          <select
            id="priority"
            name="priority"
            defaultValue="medium"
            className="field mt-1.5"
          >
            {REFERENCE.priorities.map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4">
        <button type="submit" disabled={pending} className="btn btn-primary">
          {pending ? "Создаём…" : "Создать заявку"}
        </button>
        <span className="text-xs text-gray-500">
          Данные отправятся на MCP-сервер
        </span>
      </div>
    </form>
  );
}
