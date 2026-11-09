import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronLeft, Phone, Sparkles } from "lucide-react";
import {
  getPublishedServices,
  getPublishedServiceSlugs,
  getServiceBySlug,
} from "@/lib/queries/services";
import { parseBenefits, parseGallery, parseSteps } from "@/lib/service-content";
import { siteConfig } from "@/lib/site-config";
import { ServiceIcon } from "@/components/site/service-icon";
import { ConsultationTrigger } from "@/components/site/consultation-modal";
import { SectionHeading } from "@/components/ui/section-heading";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getPublishedServiceSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    return {
      title: "خدمت پیدا نشد",
      robots: { index: false, follow: false },
    };
  }

  const title = service.seoTitle ?? service.title;
  const description = service.seoDescription ?? service.summary;
  const image = service.ogImage ?? service.heroImage ?? undefined;
  const canonical = service.canonicalUrl ?? `/services/${service.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: service.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      images: image ? [{ url: image, alt: service.heroAlt ?? service.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default function ServicePage({ params }: PageProps) {
  return (
    <Suspense fallback={<ServiceSkeleton />}>
      <ServiceDetail params={params} />
    </Suspense>
  );
}

function ServiceSkeleton() {
  return (
    <div className="bg-white pt-28">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 h-10 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 h-5 w-full max-w-2xl animate-pulse rounded bg-slate-100" />
        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

async function ServiceDetail({ params }: PageProps) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const allServices = await getPublishedServices();
  const related = allServices.filter((item) => item.slug !== service.slug).slice(0, 4);
  const benefits = parseBenefits(service.benefits);
  const steps = parseSteps(service.steps);
  const gallery = parseGallery(service.gallery);
  const url = `${siteConfig.url}/services/${service.slug}`;
  const imageUrl = service.heroImage ? `${siteConfig.url}${service.heroImage}` : undefined;

  const structuredData: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "خدمات", item: `${siteConfig.url}/services` },
        { "@type": "ListItem", position: 3, name: service.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: service.title,
      description: service.summary,
      serviceType: service.title,
      url,
      image: imageUrl,
      areaServed: { "@type": "City", name: "پردیس" },
      provider: { "@id": `${siteConfig.url}/#organization` },
    },
  ];

  if (service.faqs.length > 0) {
    structuredData.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }

  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-navy pt-28 pb-14 text-white">
        {service.heroImage ? (
          <>
            <Image
              src={service.heroImage}
              alt={service.heroAlt ?? ""}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-35"
            />
            <div
              className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,12,26,0.92)_0%,rgba(3,12,26,0.78)_55%,rgba(3,12,26,0.55)_100%)]"
              aria-hidden="true"
            />
          </>
        ) : (
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,138,0,0.22),transparent_45%)]"
            aria-hidden="true"
          />
        )}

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
              <li>
                <Link href="/services" className="transition hover:text-brand-orange">
                  خدمات
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="text-orange-200">
                {service.title}
              </li>
            </ol>
          </nav>

          <div className="mt-6 grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-orange-200">
                <ServiceIcon name={service.icon} className="h-4 w-4" />
                خدمات تخصصی پردیس سرویس
              </span>
              <h1 className="mt-4 text-3xl leading-tight font-black sm:text-4xl lg:text-5xl">
                {service.title} در پردیس
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-blue-100 sm:text-base">
                {service.summary}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="flex items-center gap-2 text-xs font-bold text-orange-200">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                مشاوره و برآورد هزینه
              </p>
              <a
                href={siteConfig.phoneHref}
                className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-3 text-sm font-extrabold text-white transition hover:bg-orange-600"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {siteConfig.phone}
              </a>
              <ConsultationTrigger
                serviceId={service.id}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/5 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
              >
                درخواست مشاوره
              </ConsultationTrigger>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article>
          <div className="rich-text" dangerouslySetInnerHTML={{ __html: service.contentHtml }} />

          {benefits.length > 0 ? (
            <section className="mt-12">
              <SectionHeading title="مزایای انتخاب ما" />
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {benefits.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-white p-4"
                  >
                    <p className="flex items-start gap-2 font-extrabold text-brand-navy">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange"
                        aria-hidden="true"
                      />
                      {item.title}
                    </p>
                    {item.description ? (
                      <p className="mt-1.5 pr-7 text-sm leading-7 text-slate-500">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {steps.length > 0 ? (
            <section className="mt-12">
              <SectionHeading title="مراحل انجام کار" />
              <ol className="mt-6 grid gap-3">
                {steps.map((step, index) => (
                  <li
                    key={step.title}
                    className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange-50 text-sm font-black text-brand-orange">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-extrabold text-brand-navy">{step.title}</p>
                      {step.description ? (
                        <p className="mt-1 text-sm leading-7 text-slate-500">{step.description}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {gallery.length > 0 ? (
            <section className="mt-12">
              <SectionHeading title="نمونه کارها" />
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {gallery.map((item) => (
                  <div
                    key={item.src}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 1024px) 40vw, (min-width: 640px) 45vw, 90vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {service.faqs.length > 0 ? (
            <section className="mt-12">
              <SectionHeading title="سوالات متداول" />
              <div className="mt-6 grid gap-3">
                {service.faqs.map((faq) => (
                  <details
                    key={faq.id}
                    className="group rounded-2xl border border-slate-200 bg-white p-4 open:border-orange-200"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-extrabold text-brand-navy [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <ChevronDown
                        className="h-5 w-5 shrink-0 text-brand-orange transition group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-8 text-slate-600">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
        </article>

        <aside className="grid content-start gap-4 lg:sticky lg:top-6 lg:self-start">
          {service.priceNote ? (
            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm font-bold text-brand-navy">
              {service.priceNote}
            </div>
          ) : null}

          <div className="rounded-2xl bg-brand-navy p-5 text-white">
            <h2 className="text-base font-black">نیاز به مشاوره دارید؟</h2>
            <p className="mt-2 text-xs leading-7 text-blue-100">
              کارشناسان ما برای بازدید، برآورد هزینه و انتخاب بهترین روش اجرا در کنار شما هستند.
            </p>
            <a
              href={siteConfig.phoneHref}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-orange-600"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              تماس با ما
            </a>
          </div>

          {related.length > 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-extrabold text-brand-navy">سایر خدمات</h2>
              <ul className="mt-3 grid gap-2">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/services/${item.slug}`}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 transition hover:bg-orange-50 hover:text-brand-orange"
                    >
                      <ServiceIcon name={item.icon} className="h-4 w-4 shrink-0" />
                      <span className="flex-1">{item.shortTitle ?? item.title}</span>
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      <section className="px-5 pb-14 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 rounded-3xl bg-brand-pale px-6 py-8 text-center sm:flex-row sm:text-right">
          <div>
            <h2 className="text-xl font-black text-brand-navy">
              {service.ctaTitle ?? `برای ${service.title} برنامه دارید؟`}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {service.ctaText ?? "همین حالا با ما تماس بگیرید تا بازدید و برآورد هزینه انجام شود."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <a
              href={siteConfig.phoneHref}
              className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {siteConfig.phone}
            </a>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-brand-navy transition hover:border-orange-200 hover:text-brand-orange"
            >
              همه خدمات
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
