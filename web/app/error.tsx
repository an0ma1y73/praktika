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
    <div className="panel max-w-xl p-5">
      <h1 className="text-lg font-semibold text-gray-900">
        Страница не открылась
      </h1>
      <p className="mt-2 text-sm leading-6 text-gray-600">
        Проверьте, что MCP-сервер запущен на 127.0.0.1:8000 и что MCP_TOKEN в
        web/.env.local совпадает с mcp_server/.env.
      </p>
      <button type="button" onClick={reset} className="btn btn-primary mt-4">
        Попробовать снова
      </button>
    </div>
  );
}
