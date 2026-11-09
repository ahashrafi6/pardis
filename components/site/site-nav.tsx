"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/lib/site-config";
import { useConsultation } from "@/components/site/consultation-modal";

export function SiteNav() {
  const pathname = usePathname();
  const { openConsultation } = useConsultation();

  return (
    <nav
      className="hidden items-center gap-7 text-sm font-semibold text-slate-700 lg:flex"
      aria-label="منوی اصلی"
    >
      {mainNav.map((item) => {
        if (item.href === "/#contact") {
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => openConsultation()}
              className="transition hover:text-brand-orange"
            >
              {item.label}
            </button>
          );
        }

        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              active
                ? "border-b-2 border-brand-orange pb-2 text-brand-orange"
                : "transition hover:text-brand-orange"
            }
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
