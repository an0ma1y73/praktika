import {
  priorityClassName,
  priorityLabel,
  statusClassName,
  statusLabel,
} from "@/lib/ticket-status";

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`badge ${statusClassName(status)}`}>
      {statusLabel(status)}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={`badge ${priorityClassName(priority)}`}>
      {priorityLabel(priority)}
    </span>
  );
}
