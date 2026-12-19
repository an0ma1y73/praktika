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
      <body>
        <div className="page">
          <header className="site-header">
            <Link href="/" className="site-title">
              Заявки IT-отдела
            </Link>
            <SiteNav />
          </header>
          <main>{children}</main>
          <footer className="muted" style={{ margin: "24px 0 8px" }}>
            Данные хранятся в SQLite на MCP-сервере, токен MCP не передаётся в
            браузер
          </footer>
        </div>
      </body>
    </html>
  );
}
