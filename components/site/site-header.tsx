import Link from "next/link";
import { House, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { MobileMenu } from "@/components/site/mobile-menu";
import { SiteNav } from "@/components/site/site-nav";
import { ConsultationTrigger } from "@/components/site/consultation-modal";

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

          <SiteNav />

          <div className="flex shrink-0 items-center gap-2">
            <ConsultationTrigger
              ariaLabel="تماس و درخواست مشاوره"
              className="group grid h-10 w-10 place-items-center rounded-full bg-brand-orange text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
            >
              <Phone className="h-4 w-4 transition group-hover:scale-110" aria-hidden="true" />
            </ConsultationTrigger>
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
