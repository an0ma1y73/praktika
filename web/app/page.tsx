import Link from "next/link";

import { checkModelConnection } from "@/lib/llm";
import { checkMcpConnection } from "@/lib/mcp";

export const dynamic = "force-dynamic";

const sections = [
  { href: "/tickets", title: "Заявки", text: "Список с фильтрами и карточки." },
  { href: "/tickets/new", title: "Новая заявка", text: "Форма создания заявки." },
  { href: "/reference", title: "Справочник", text: "Категории, SLA, инженеры." },
  { href: "/chat", title: "Чат", text: "Ассистент вызывает инструменты MCP." },
];

function StatusRow({
  title,
  ok,
  message,
}: {
  title: string;
  ok: boolean;
  message: string;
}) {
  return (
    <div>
      <strong>
        <span className={ok ? "dot-ok" : "dot-bad"} />
        {title}: {ok ? "работает" : "недоступен"}
      </strong>
      <p className="muted">{message}</p>
    </div>
  );
}

export default async function HomePage() {
  const [mcp, model] = await Promise.all([
    checkMcpConnection(),
    checkModelConnection(),
  ]);

  return (
    <div>
      <h1>Панель управления</h1>
      <p className="muted">
        Учёт заявок IT-отдела. Панель работает с MCP-сервером напрямую, без
        языковой модели.
      </p>

      <section className="panel">
        <div className="panel-head">Состояние сервисов</div>
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
          <StatusRow title="MCP-сервер" ok={mcp.ok} message={mcp.message} />
          <StatusRow title="Языковая модель" ok={model.ok} message={model.message} />
        </div>
        {!mcp.ok && (
          <p className="error">
            Запустите python server.py в папке mcp_server и проверьте MCP_TOKEN.
          </p>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">Разделы панели</div>
        <ul className="simple-list">
          {sections.map((section) => (
            <li key={section.href}>
              <Link href={section.href}>{section.title}</Link> — {section.text}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <div className="panel-head">Возможности сервера</div>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(4, 1fr)" }}>
          <div className="stat"><b>9</b><span className="muted">инструментов</span></div>
          <div className="stat"><b>3</b><span className="muted">ресурса</span></div>
          <div className="stat"><b>1</b><span className="muted">промпт</span></div>
          <div className="stat"><b>HTTP</b><span className="muted">транспорт</span></div>
        </div>
      </section>
    </div>
  );
}
