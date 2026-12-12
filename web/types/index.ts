export type TicketStatus =
  | "new"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "escalated"
  | "closed";

export type TicketPriority = "low" | "medium" | "high" | "critical";

export interface Ticket {
  id: number;
  title: string;
  description: string;
  category_id: number;
  category_name: string | null;
  sla_hours: number | null;
  status: TicketStatus | string;
  priority: TicketPriority | string;
  created_at: string;
  assigned_engineer_id: number | null;
  engineer_name: string | null;
  assigned_at: string | null;
  closed_at: string | null;
  escalated: number;
  reaction_hours: number | null;
  cost_currency: string | null;
  cost_foreign: number | null;
  cost_rub: number | null;
}

export interface TicketsPayload {
  count: number;
  tickets: Ticket[];
}

export interface Category {
  id: number;
  name: string;
  sla_hours: number;
}

export interface Engineer {
  id: number;
  name: string;
  specialization: string;
}

export interface ReferenceStatus {
  value: string;
  label: string;
}

export interface ReferencePayload {
  categories: Category[];
  engineers: Engineer[];
  statuses: ReferenceStatus[];
  priorities: ReferenceStatus[];
  external_service: {
    base_url: string;
    rate_path: string;
    description: string;
    cache_ttl_seconds: number;
  };
  limits: {
    max_output_chars: number;
    search_limit: number;
    external_timeout_seconds: number;
  };
  approval_required: string[];
}

export interface ToolResult {
  text: string;
  isError: boolean;
}

export interface PromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

export interface PromptInfo {
  name: string;
  title?: string;
  description?: string;
  arguments: PromptArgument[];
}

export interface ActionResult {
  error?: string;
}

export interface ConnectionState {
  ok: boolean;
  message: string;
}
