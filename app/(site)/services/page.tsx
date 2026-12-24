import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { ArrowLeft, ChevronLeft, Phone } from "lucide-react";
import { getPublishedServices } from "@/lib/queries/services";
import { siteConfig } from "@/lib/site-config";
import { ServiceIcon } from "@/components/site/service-icon";

export const metadata: Metadata = {
  title: "خدمات ساختمانی در پردیس",
  description:
    "فهرست کامل خدمات ساختمانی پردیس سرویس شامل نقاشی، کابینت MDF، لوله‌کشی، کناف، برق، کاشی و سرامیک، بازسازی و بنایی.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "خدمات ساختمانی در پردیس",
    description: "همه خدمات ساختمانی مورد نیاز شما در پردیس؛ با متخصصان تاییدشده و قیمت شفاف.",
    url: "/services",
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "خانه", item: siteConfig.url },
    { "@type": "ListItem", position: 2, name: "خدمات", item: `${siteConfig.url}/services` },
  ],
};

export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesSkeleton />}>
      <ServicesContent />
    </Suspense>
  );
}

function ServicesSkeleton() {
  return (
    <div className="pt-28">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="h-10 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

async function ServicesContent() {
  await io();

  const services = await getPublishedServices();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "خدمات ساختمانی پردیس سرویس",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: service.title,
      url: `${siteConfig.url}/services/${service.slug}`,
    })),
  };

  return (
    <>
      <section className="relative overflow-hidden bg-brand-navy pt-28 pb-12 text-white">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,138,0,0.18),transparent_45%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <nav aria-label="مسیر صفحه" className="text-xs font-semibold text-blue-100">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="transition hover:text-brand-orange">
                  خانه
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="text-orange-200">
                خدمات
              </li>
            </ol>
          </nav>

          <h1 className="mt-5 text-3xl font-black sm:text-4xl">خدمات ساختمانی در پردیس</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-blue-100 sm:text-base">
            از نقاشی و کابینت تا تأسیسات، بازسازی و بنایی؛ برای هر نیاز ساختمانی خود یک صفحه اختصاصی
            با جزئیات، مراحل اجرا و پاسخ سوالات متداول داریم.
          </p>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                prefetch={true}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-[0_16px_32px_rgba(255,138,0,0.14)]"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-orange-50 text-brand-orange">
                  <ServiceIcon name={service.icon} className="h-7 w-7" />
                </span>
                <h2 className="mt-4 text-lg font-extrabold text-brand-navy">{service.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-7 text-slate-500">{service.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange">
                  مشاهده جزئیات
                  <ArrowLeft
                    className="h-3.5 w-3.5 transition group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-14 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 rounded-3xl bg-brand-pale px-6 py-8 text-center sm:flex-row sm:text-right">
          <div>
            <h2 className="text-xl font-black text-brand-navy">خدمت موردنظر را پیدا نکردید؟</h2>
            <p className="mt-1 text-sm text-slate-500">
              با ما تماس بگیرید تا راهنمایی لازم را دریافت کنید.
            </p>
          </div>
          <a
            href={siteConfig.phoneHref}
            className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {siteConfig.phone}
          </a>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, itemListJsonLd]).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
