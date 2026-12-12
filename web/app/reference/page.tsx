import { friendlyMcpError, getReference } from "@/lib/mcp";
import { REFERENCE } from "@/lib/reference";
import type { ReferencePayload } from "@/types";

import { PriorityBadge, StatusBadge } from "../tickets/status-badge";

export const dynamic = "force-dynamic";

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export default async function ReferencePage() {
  let reference: ReferencePayload = REFERENCE;
  let error: string | null = null;

  try {
    reference = await getReference();
  } catch (cause) {
    error = friendlyMcpError(cause);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Справочник</h1>
        <p className="mt-1 max-w-2xl text-sm text-gray-600">
          Категории с нормами SLA, инженеры, статусы и приоритеты. В рабочем
          режиме данные читаются из ресурса MCP.
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          Ресурс справочника недоступен: {error} Показаны значения по умолчанию
          из кода панели.
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Категории и SLA">
          <ul className="divide-y divide-gray-100 text-sm">
            {reference.categories.map((category) => (
              <li
                key={category.id}
                className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
              >
                <span className="text-gray-800">{category.name}</span>
                <span className="badge border-gray-200 bg-gray-100 text-gray-600">
                  SLA {category.sla_hours} ч
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Инженеры">
          <ul className="divide-y divide-gray-100 text-sm">
            {reference.engineers.map((engineer) => (
              <li
                key={engineer.id}
                className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
              >
                <span className="text-xs text-gray-400">
                  #{String(engineer.id).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-medium text-gray-900">{engineer.name}</p>
                  <p className="text-xs text-gray-500">
                    {engineer.specialization}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Статусы заявки">
          <ul className="flex flex-wrap gap-2">
            {reference.statuses.map((status) => (
              <li key={status.value}>
                <StatusBadge status={status.value} />
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-gray-100 pt-3 text-xs leading-5 text-gray-500">
            Закрытие — отдельный необратимый инструмент close_ticket с
            подтверждением человеком.
          </p>
        </Panel>

        <Panel title="Приоритеты">
          <ul className="flex flex-wrap gap-2">
            {reference.priorities.map((priority) => (
              <li key={priority.value}>
                <PriorityBadge priority={priority.value} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Внешний сервис">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-gray-500">Адрес</dt>
              <dd className="mt-1 break-all text-gray-800">
                {reference.external_service.base_url}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-gray-100 pt-2">
              <div>
                <dt className="text-xs text-gray-500">Путь</dt>
                <dd className="mt-1 text-gray-800">
                  {reference.external_service.rate_path}
                </dd>
              </div>
              <div className="text-right">
                <dt className="text-xs text-gray-500">Кэш</dt>
                <dd className="mt-1 text-gray-800">
                  {reference.external_service.cache_ttl_seconds} с
                </dd>
              </div>
            </div>
            <p className="border-t border-gray-100 pt-2 text-xs leading-5 text-gray-500">
              {reference.external_service.description}
            </p>
          </dl>
        </Panel>

        <Panel title="Ограничения и подтверждения">
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex justify-between gap-3">
              <span>Символов в ответе инструмента</span>
              <span className="text-gray-900">
                {reference.limits.max_output_chars}
              </span>
            </li>
            <li className="flex justify-between gap-3 border-t border-gray-100 pt-2">
              <span>Лимит поиска</span>
              <span className="text-gray-900">
                {reference.limits.search_limit} заявок
              </span>
            </li>
            <li className="flex justify-between gap-3 border-t border-gray-100 pt-2">
              <span>Таймаут внешнего сервиса</span>
              <span className="text-gray-900">
                {reference.limits.external_timeout_seconds} с
              </span>
            </li>
            <li className="border-t border-gray-100 pt-2">
              Подтверждение человека:{" "}
              <span className="text-gray-900">
                {reference.approval_required.length > 0
                  ? reference.approval_required.join(", ")
                  : "не требуется"}
              </span>
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
