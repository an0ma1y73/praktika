/**
 * Единственный список инструментов, которые меняют данные необратимо.
 * Используется и чатом (флаг needsApproval), и панелью (страница закрытия).
 */
export const NEEDS_APPROVAL = ["close_ticket"] as const;

export function requiresApproval(toolName: string): boolean {
  return (NEEDS_APPROVAL as readonly string[]).includes(toolName);
}
