import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import { parseBenefits, parseGallery, parseSteps } from "@/lib/service-content";
import type { ServiceFormValues } from "@/lib/service-form";
import { ServiceForm } from "@/components/admin/service-form";
import { DeleteServiceButton } from "@/components/admin/delete-service-button";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await connection();

  const { id } = await params;
  const service = await prisma.service.findUnique({ where: { id }, select: { title: true } });

  return {
    title: service ? `ویرایش ${service.title}` : "ویرایش خدمت",
  };
}

export default async function EditServicePage({ params, searchParams }: PageProps) {
  await connection();

  const { id } = await params;
  const { saved } = await searchParams;

  const service = await prisma.service.findUnique({
    where: { id },
    include: { faqs: { orderBy: { order: "asc" } } },
  });

  if (!service || service.deletedAt) {
    notFound();
  }

  const initial: ServiceFormValues = {
    id: service.id,
    title: service.title,
    slug: service.slug,
    shortTitle: service.shortTitle ?? "",
    icon: service.icon,
    summary: service.summary,
    contentHtml: service.contentHtml,
    heroImage: service.heroImage ?? "",
    heroAlt: service.heroAlt ?? "",
    status: service.status,
    isFeatured: service.isFeatured,
    order: String(service.order),
    ctaTitle: service.ctaTitle ?? "",
    ctaText: service.ctaText ?? "",
    priceNote: service.priceNote ?? "",
    seoTitle: service.seoTitle ?? "",
    seoDescription: service.seoDescription ?? "",
    ogImage: service.ogImage ?? "",
    canonicalUrl: service.canonicalUrl ?? "",
    noIndex: service.noIndex,
    benefits: parseBenefits(service.benefits),
    steps: parseSteps(service.steps),
    gallery: parseGallery(service.gallery),
    faqs: service.faqs.map((faq) => ({ question: faq.question, answer: faq.answer })),
  };

  return (
    <div>
      {saved === "1" ? (
        <p className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          تغییرات با موفقیت ذخیره و روی سایت اعمال شد.
        </p>
      ) : null}

      <ServiceForm initial={initial} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <Link
          href={service.status === "PUBLISHED" ? `/services/${service.slug}` : "/6415/services"}
          target={service.status === "PUBLISHED" ? "_blank" : undefined}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-brand-orange"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          {service.status === "PUBLISHED" ? "مشاهده صفحه خدمت" : "بازگشت به فهرست"}
        </Link>

        <DeleteServiceButton id={service.id} title={service.title} />
      </div>
    </div>
  );
}
