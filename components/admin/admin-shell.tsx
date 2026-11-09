"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FileText,
  FolderTree,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  PanelsTopLeft,
} from "lucide-react";
import { logoutAction } from "@/app/admin/login/actions";

const navItems = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard },
  { href: "/admin/services", label: "خدمات", icon: PanelsTopLeft },
  { href: "/admin/posts", label: "مقالات", icon: FileText },
  { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: FolderTree },
  { href: "/admin/media", label: "کتابخانه فایل", icon: Images },
  { href: "/admin/leads", label: "درخواست‌ها", icon: Inbox },
] as const;

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-orange-50 text-sm font-black text-brand-orange">
              پ
            </span>
            <span className="text-sm font-black text-brand-navy">پنل مدیریت پردیس سرویس</span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="hidden text-slate-500 sm:inline">{adminName}</span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-slate-700 transition hover:bg-slate-200"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              مشاهده سایت
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-red-700 transition hover:bg-red-100"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                خروج
              </button>
            </form>
          </div>
        </div>

        <nav
          aria-label="منوی پنل مدیریت"
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6"
        >
          {navItems.map((item) => {
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-brand-navy text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-brand-navy"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
