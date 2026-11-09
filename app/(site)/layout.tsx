import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { BackToTop } from "@/components/site/back-to-top";
import { ConsultationProvider } from "@/components/site/consultation-modal";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConsultationProvider>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-brand-navy text-sm font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:px-4 focus:py-2"
      >
        رفتن به محتوای اصلی
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <BackToTop />
    </ConsultationProvider>
  );
}
