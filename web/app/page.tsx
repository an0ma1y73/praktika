import Link from "next/link";

import { checkModelConnection } from "@/lib/llm";
import { checkMcpConnection } from "@/lib/mcp";

export const dynamic = "force-dynamic";

const sections = [
  {
    href: "/tickets",
    title: "Список заявок",
    text: "Все заявки с фильтрами по статусу и приоритету.",
  },
  {
    href: "/tickets/new",
    title: "Создать заявку",
    text: "Форма создания: тема, описание, категория и приоритет.",
  },
  {
    href: "/reference",
    title: "Справочник",
    text: "Категории с нормами SLA, инженеры и допустимые статусы.",
  },
  {
    href: "/chat",
    title: "Чат-ассистент",
    text: "Запросы к модели, которая сама вызывает инструменты MCP.",
  },
];

function StatusRow({
  title,
  ok,
  message,
  hint,
}: {
  title: string;
  ok: boolean;
  message: string;
  hint: string;
}) {
  return (
    <div className="rounded-md border border-gray-200 p-3">
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className={`h-2 w-2 shrink-0 rounded-full ${
            ok ? "bg-green-500" : "bg-red-500"
          }`}
        />
        <span className="text-sm font-medium text-gray-800">{title}</span>
        <span
          className={`ml-auto text-xs ${
            ok ? "text-green-700" : "text-red-700"
          }`}
        >
          {ok ? "работает" : "ошибка"}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-gray-600">{message}</p>
      {!ok && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

export default async function HomePage() {
  const [mcp, model] = await Promise.all([
    checkMcpConnection(),
    checkModelConnection(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Панель управления
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-gray-600">
          Учёт заявок IT-отдела, назначение инженеров, смена статусов и контроль
          времени реакции. Панель работает напрямую с MCP-сервером, без модели.
        </p>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2 className="text-sm font-semibold text-gray-800">
            Состояние сервисов
          </h2>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <StatusRow
            title="MCP-сервер"
            ok={mcp.ok}
            message={mcp.message}
            hint="Запустите python server.py в папке mcp_server и проверьте MCP_TOKEN."
          />
          <StatusRow
            title="Языковая модель"
            ok={model.ok}
            message={model.message}
            hint="Нужна Ollama на 127.0.0.1:11434 и модель qwen3:4b-instruct."
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-gray-800">
          Разделы панели
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {sections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="panel p-4 transition hover:border-blue-300 hover:bg-blue-50/30"
            >
              <h3 className="text-sm font-medium text-blue-700">
                {section.title}
              </h3>
              <p className="mt-1 text-sm text-gray-600">{section.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel p-4">
        <h2 className="text-sm font-semibold text-gray-800">
          Возможности сервера
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-gray-500">Инструменты</p>
            <p className="font-medium text-gray-900">9</p>
          </div>
          <div>
            <p className="text-gray-500">Ресурсы</p>
            <p className="font-medium text-gray-900">3</p>
          </div>
          <div>
            <p className="text-gray-500">Промпты</p>
            <p className="font-medium text-gray-900">1</p>
          </div>
          <div>
            <p className="text-gray-500">Транспорт</p>
            <p className="font-medium text-gray-900">Streamable HTTP</p>
          </div>
        </div>
      </section>

      {!mcp.ok && (
        <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Пока MCP-сервер не запущен, списки и формы будут показывать ошибку.
          Инструкция по запуску есть в README.md.
        </p>
      )}
    </div>
  );
}
