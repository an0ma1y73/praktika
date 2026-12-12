export const STATUS_LABELS: Record<string, string> = {
  new: "Новая",
  assigned: "Назначена",
  in_progress: "В работе",
  resolved: "Решена",
  escalated: "Эскалирована",
  closed: "Закрыта",
};

export const PRIORITY_LABELS: Record<string, string> = {
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
  critical: "Критический",
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function priorityLabel(priority: string): string {
  return PRIORITY_LABELS[priority] ?? priority;
}

export function statusClassName(status: string): string {
  switch (status) {
    case "new":
      return "bg-sky-100 text-sky-900 border-sky-300";
    case "assigned":
      return "bg-indigo-100 text-indigo-900 border-indigo-300";
    case "in_progress":
      return "bg-amber-100 text-amber-900 border-amber-300";
    case "resolved":
      return "bg-emerald-100 text-emerald-900 border-emerald-300";
    case "escalated":
      return "bg-red-100 text-red-900 border-red-300";
    case "closed":
      return "bg-slate-200 text-slate-700 border-slate-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
}

export function priorityClassName(priority: string): string {
  switch (priority) {
    case "critical":
      return "bg-red-100 text-red-900 border-red-300";
    case "high":
      return "bg-orange-100 text-orange-900 border-orange-300";
    case "medium":
      return "bg-yellow-100 text-yellow-900 border-yellow-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
}

export function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
