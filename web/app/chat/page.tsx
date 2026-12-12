import Link from "next/link";

import { friendlyMcpError, getPrompts } from "@/lib/mcp";
import type { PromptInfo } from "@/types";

import Chat from "./chat";

export const dynamic = "force-dynamic";

export default async function ChatPage() {
  let prompts: PromptInfo[] = [];
  let connectionError: string | null = null;

  try {
    prompts = await getPrompts();
  } catch (error) {
    connectionError = friendlyMcpError(error);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Чат-ассистент</h1>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Модель получает инструменты MCP и показывает каждый вызов: имя,
          аргументы и ответ сервера. Запросы идут с сервера Next.js —{" "}
          <Link
            href="/reference"
            className="text-blue-700 underline underline-offset-4"
          >
            токен MCP не попадает в браузер
          </Link>
          .
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Модель: {process.env.LLM_MODEL ?? "qwen3:4b-instruct"}. Если ответ
          пустой, проверьте Ollama.
        </p>
      </div>

      {connectionError && (
        <p
          role="alert"
          className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          {connectionError} Промпты MCP временно недоступны, но поле ввода
          остаётся рабочим.
        </p>
      )}

      <Chat prompts={prompts} />
    </div>
  );
}
