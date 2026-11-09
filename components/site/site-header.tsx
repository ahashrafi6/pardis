import Link from "next/link";
import { House, Search, UserRound } from "lucide-react";
import { mainNav, siteConfig } from "@/lib/site-config";
import { MobileMenu } from "@/components/site/mobile-menu";

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-3 z-30 px-3 sm:px-6">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-soft backdrop-blur">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2"
            aria-label={`${siteConfig.name} - صفحه اصلی`}
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-brand-orange">
              <House className="h-7 w-7" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg leading-5 font-black text-brand-navy sm:text-xl">
                {siteConfig.name}
              </span>
              <span className="block text-[10px] font-medium text-slate-500">
                {siteConfig.tagline}
              </span>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-7 text-sm font-semibold text-slate-700 lg:flex"
            aria-label="منوی اصلی"
          >
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.href === "/"
                    ? "border-b-2 border-brand-orange pb-2 text-brand-orange"
                    : "transition hover:text-brand-orange"
                }
                aria-current={item.href === "/" ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="جستجو"
              className="hidden h-10 w-10 place-items-center rounded-full bg-slate-100 text-brand-navy transition hover:bg-orange-50 hover:text-brand-orange sm:grid"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link
              href="/#contact"
              aria-label="ورود / ثبت نام"
              className="inline-flex items-center gap-2 rounded-full bg-brand-orange p-2.5 text-xs font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <UserRound className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">ورود / ثبت نام</span>
            </Link>
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
