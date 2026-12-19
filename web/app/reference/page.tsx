import { friendlyMcpError, getReference } from "@/lib/mcp";
import { REFERENCE } from "@/lib/reference";
import type { ReferencePayload } from "@/types";

export const dynamic = "force-dynamic";

export default async function ReferencePage() {
  let reference: ReferencePayload = REFERENCE;
  let error: string | null = null;

  try {
    reference = await getReference();
  } catch (cause) {
    error = friendlyMcpError(cause);
  }

  return (
    <div>
      <h1>Справочник</h1>
      {error && (
        <p className="error">
          Ресурс MCP недоступен: {error}. Показаны значения по умолчанию.
        </p>
      )}

      <h2>Категории и SLA</h2>
      <div className="panel"><table className="simple-table">
        <thead>
          <tr>
            <th>Категория</th>
            <th>Норма SLA</th>
          </tr>
        </thead>
        <tbody>
          {reference.categories.map((category) => (
            <tr key={category.id}>
              <td>{category.name}</td>
              <td>{category.sla_hours} ч</td>
            </tr>
          ))}
        </tbody>
      </table></div>

      <h2>Инженеры</h2>
      <div className="panel"><table className="simple-table">
        <thead>
          <tr>
            <th>Инженер</th>
            <th>Специализация</th>
          </tr>
        </thead>
        <tbody>
          {reference.engineers.map((engineer) => (
            <tr key={engineer.id}>
              <td>{engineer.name}</td>
              <td>{engineer.specialization}</td>
            </tr>
          ))}
        </tbody>
      </table></div>

      <h2>Статусы</h2>
      <p>{reference.statuses.map((item) => item.label).join(", ")}</p>
      <p className="muted">
        Закрытие выполняется отдельным инструментом close_ticket с
        подтверждением человеком.
      </p>

      <h2>Приоритеты</h2>
      <p>{reference.priorities.map((item) => item.label).join(", ")}</p>

      <h2>Внешний сервис</h2>
      <p className="muted">
        Адрес: {reference.external_service.base_url}
        <br />
        Путь: {reference.external_service.rate_path}
        <br />
        Кэш: {reference.external_service.cache_ttl_seconds} с
      </p>
      <p>{reference.external_service.description}</p>

      <h2>Ограничения и подтверждения</h2>
      <div className="panel"><table className="simple-table">
        <tbody>
          <tr>
            <th>Символов в ответе</th>
            <td>{reference.limits.max_output_chars}</td>
          </tr>
          <tr>
            <th>Лимит поиска</th>
            <td>{reference.limits.search_limit} заявок</td>
          </tr>
          <tr>
            <th>Таймаут сервиса</th>
            <td>{reference.limits.external_timeout_seconds} с</td>
          </tr>
          <tr>
            <th>Требует подтверждения</th>
            <td>
              {reference.approval_required.length > 0
                ? reference.approval_required.join(", ")
                : "не требуется"}
            </td>
          </tr>
        </tbody>
      </table></div>
    </div>
  );
}
