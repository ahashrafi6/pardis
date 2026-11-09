import Link from "next/link";
import { House, Phone } from "lucide-react";
import { mainNav, services, siteConfig } from "@/lib/site-config";

const quickLinks = mainNav.filter(
  (item) => item.href !== "/#about" && item.href !== "/#contact",
);

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-[#071d38] px-5 pt-12 text-white sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            href="/"
            className="mb-5 flex items-center gap-2"
            aria-label={`${siteConfig.name} - صفحه اصلی`}
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-brand-orange">
              <House className="h-7 w-7" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-xl font-black">{siteConfig.name}</strong>
              <small className="text-[10px] text-slate-300">{siteConfig.tagline}</small>
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-7 text-slate-300">
            ارائه‌دهنده بهترین خدمات ساختمانی با کیفیت، قیمت مناسب و متخصصان حرفه‌ای در سراسر پردیس.
          </p>
        </div>

        <div>
          <h3 className="mb-5 font-extrabold">دسترسی سریع</h3>
          <ul className="grid gap-3 text-sm text-slate-300">
            {quickLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-brand-orange">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-5 font-extrabold">دسته‌بندی خدمات</h3>
          <ul className="grid gap-3 text-sm text-slate-300">
            {services.slice(0, 5).map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  className="transition hover:text-brand-orange"
                >
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-5 font-extrabold">تماس با ما</h3>
          <p className="mb-5 text-sm leading-7 text-slate-300">
            برای دریافت مشاوره رایگان و سفارش خدمات ساختمانی، با ما تماس بگیرید.
          </p>
          <ul className="grid gap-4 text-sm text-slate-300">
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <a
                href={siteConfig.phoneHref}
                className="transition hover:text-brand-orange"
                dir="ltr"
              >
                {siteConfig.phone}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row">
          <p>© ۱۴۰۵ - کلیه حقوق مادی و معنوی متعلق به {siteConfig.name} می‌باشد.</p>
        </div>
      </div>
    </footer>
  );
}
