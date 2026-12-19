"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/tickets", label: "Заявки" },
  { href: "/tickets/new", label: "Новая заявка" },
  { href: "/reference", label: "Справочник" },
  { href: "/chat", label: "Чат" },
];

function activeHref(pathname: string): string {
  const matches = NAV.filter((item) =>
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  matches.sort((a, b) => b.href.length - a.href.length);
  return matches[0]?.href ?? "";
}

export function SiteNav() {
  const pathname = usePathname();
  const active = activeHref(pathname);

  return (
    <nav className="site-nav" aria-label="Основная навигация">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
