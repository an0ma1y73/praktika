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
    <div>
      <h1>Чат-ассистент</h1>
      <p className="muted">
        Модель видит инструменты MCP и показывает вызовы: имя, аргументы и
        ответ сервера.{" "}
        <Link href="/reference">Токен MCP не попадает в браузер.</Link>
      </p>
      <p className="muted">
        Модель: {process.env.LLM_MODEL ?? "qwen3:4b-instruct"}. Если ответ
        пустой, проверьте Ollama.
      </p>
      {connectionError && (
        <p className="error">
          {connectionError} Промпты MCP временно недоступны, поле ввода
          работает.
        </p>
      )}
      <Chat prompts={prompts} />
    </div>
  );
}
