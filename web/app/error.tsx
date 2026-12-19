"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="panel">
      <h1>Страница не открылась</h1>
      <p>
        Проверьте, что MCP-сервер запущен на 127.0.0.1:8000 и что MCP_TOKEN в
        web/.env.local совпадает с mcp_server/.env.
      </p>
      <button type="button" onClick={reset} className="btn">
        Попробовать снова
      </button>
    </div>
  );
}
