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
    <nav aria-label="Основная навигация" className="overflow-x-auto">
      <ul className="flex min-w-max gap-1">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active === item.href ? "page" : undefined}
              className={`block whitespace-nowrap rounded-md px-3 py-2 text-sm ${
                active === item.href
                  ? "bg-blue-50 font-medium text-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
