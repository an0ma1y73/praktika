import type { ReferencePayload } from "@/types";

/**
 * Справочные значения панели. Держим их рядом с интерфейсом, чтобы формы
 * работали без обращения к MCP. Списки статусов и приоритетов должны
 * совпадать с mcp_server/db.py.
 */
export const REFERENCE: ReferencePayload = {
  categories: [
    { id: 1, name: "Оборудование", sla_hours: 8 },
    { id: 2, name: "Программное обеспечение", sla_hours: 4 },
    { id: 3, name: "Сеть", sla_hours: 2 },
    { id: 4, name: "Доступы", sla_hours: 1 },
    { id: 5, name: "Прочее", sla_hours: 24 },
  ],
  engineers: [
    { id: 1, name: "Иванов Иван", specialization: "Оборудование" },
    { id: 2, name: "Петров Пётр", specialization: "Сеть" },
    { id: 3, name: "Сидоров Сидор", specialization: "Программное обеспечение" },
    { id: 4, name: "Кузнецова Анна", specialization: "Доступы" },
  ],
  statuses: [
    { value: "new", label: "новая" },
    { value: "assigned", label: "назначена" },
    { value: "in_progress", label: "в работе" },
    { value: "resolved", label: "решена" },
    { value: "escalated", label: "эскалирована" },
    { value: "closed", label: "закрыта" },
  ],
  priorities: [
    { value: "low", label: "низкий" },
    { value: "medium", label: "средний" },
    { value: "high", label: "высокий" },
    { value: "critical", label: "критический" },
  ],
  external_service: {
    base_url: "https://mocks.academy.sharapov.biz",
    rate_path: "/er-api/v6/latest/{currency}",
    description: "Курсы валют к рублю из сервиса учебных API.",
    cache_ttl_seconds: 600,
  },
  limits: {
    max_output_chars: 6000,
    search_limit: 50,
    external_timeout_seconds: 8,
  },
  approval_required: ["close_ticket"],
};
