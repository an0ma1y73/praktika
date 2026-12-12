import type { Metadata } from "next";
import Link from "next/link";

import "./globals.css";
import { SiteNav } from "./site-nav";

export const metadata: Metadata = {
  title: "Заявки IT-отдела",
  description:
    "Учебный проект: панель учёта заявок IT-отдела на Next.js и MCP-сервере.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="flex min-h-screen flex-col bg-gray-50 text-gray-900 antialiased">
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
            <div className="flex items-center justify-between gap-4 py-3">
              <Link href="/" className="flex min-w-0 items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-blue-600 text-sm font-bold text-white">
                  IT
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-gray-900">
                    Заявки IT-отдела
                  </span>
                  <span className="block truncate text-xs text-gray-500">
                    Учебный проект · Next.js + MCP
                  </span>
                </span>
              </Link>
              <span className="hidden shrink-0 text-xs text-gray-500 sm:block">
                MCP: 127.0.0.1:8000
              </span>
            </div>
            <div className="border-t border-gray-100 py-1">
              <SiteNav />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-gray-200 bg-white">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-4 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>Данные хранятся в SQLite на MCP-сервере</span>
            <span>Токен MCP не передаётся в браузер</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
