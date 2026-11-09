import type { Metadata } from "next";
import Link from "next/link";
import { House } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { BackToTop } from "@/components/site/back-to-top";
import { ConsultationProvider } from "@/components/site/consultation-modal";

export const metadata: Metadata = {
  title: "صفحه یافت نشد",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <ConsultationProvider>
      <SiteHeader />
      <main
        id="main"
        className="grid min-h-[70vh] place-items-center bg-brand-pale px-5 pt-32 pb-20 text-center"
      >
        <div>
          <span className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-2xl bg-white text-brand-orange shadow-soft">
            <House className="h-10 w-10" aria-hidden="true" />
          </span>
          <p className="text-6xl font-black text-brand-navy">۴۰۴</p>
          <h1 className="mt-4 text-2xl font-black text-brand-navy">صفحه مورد نظر پیدا نشد</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">
            ممکن است آدرس را اشتباه وارد کرده باشید یا این صفحه جابه‌جا شده باشد.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-orange px-7 py-3 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </main>
      <SiteFooter />
      <BackToTop />
    </ConsultationProvider>
  );
}
