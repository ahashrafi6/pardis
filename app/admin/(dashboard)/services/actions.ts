"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sanitizeContent } from "@/lib/sanitize";
import { normalizeSlug } from "@/lib/slug";

const benefitSchema = z.object({
  title: z.string().trim().max(120),
  description: z.string().trim().max(500),
});

const stepSchema = z.object({
  title: z.string().trim().max(120),
  description: z.string().trim().max(500),
});

const gallerySchema = z.object({
  src: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || value.startsWith("/"), "مسیر تصویر باید داخلی باشد."),
  alt: z.string().trim().max(200),
});

const faqSchema = z.object({
  question: z.string().trim().max(300),
  answer: z.string().trim().max(3000),
});

const serviceSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(2, "عنوان خدمت را وارد کنید.").max(120),
  slug: z.string().trim().max(160).optional().default(""),
  shortTitle: z.string().trim().max(80).optional().default(""),
  icon: z.string().trim().min(1).max(60),
  summary: z.string().trim().min(10, "خلاصه خدمت باید حداقل ۱۰ کاراکتر باشد.").max(500),
  contentHtml: z.string().max(300_000),
  heroImage: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine((value) => value === "" || value.startsWith("/"), "مسیر تصویر باید داخلی باشد."),
  heroAlt: z.string().trim().max(200).optional().default(""),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  isFeatured: z.boolean(),
  order: z.coerce.number().int().min(0).max(999),
  ctaTitle: z.string().trim().max(160).optional().default(""),
  ctaText: z.string().trim().max(600).optional().default(""),
  priceNote: z.string().trim().max(160).optional().default(""),
  seoTitle: z.string().trim().max(160).optional().default(""),
  seoDescription: z.string().trim().max(320).optional().default(""),
  ogImage: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine((value) => value === "" || value.startsWith("/"), "مسیر تصویر باید داخلی باشد."),
  canonicalUrl: z.string().trim().max(500).optional().default(""),
  noIndex: z.boolean(),
  benefits: z.array(benefitSchema).max(12),
  steps: z.array(stepSchema).max(12),
  gallery: z.array(gallerySchema).max(12),
  faqs: z.array(faqSchema).max(20),
});

export type SaveServiceState = {
  error?: string;
  success?: string;
};

async function buildUniqueSlug(desired: string, currentId?: string): Promise<string> {
  const base = normalizeSlug(desired) || "service";
  let candidate = base;
  let counter = 2;

  // Limit the loop so a bad input can never hang the request.
  while (counter < 100) {
    const existing = await prisma.service.findFirst({
      where: {
        slug: candidate,
        ...(currentId ? { id: { not: currentId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) {
      return candidate;
    }

    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return `${base}-${Date.now()}`;
}

export async function saveServiceAction(
  _previousState: SaveServiceState,
  formData: FormData,
): Promise<SaveServiceState> {
  const admin = await requireAdmin();

  const rawPayload = String(formData.get("payload") ?? "");
  if (!rawPayload) {
    return { error: "داده‌ای برای ذخیره ارسال نشد." };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawPayload);
  } catch {
    return { error: "ساختار داده ارسالی معتبر نیست." };
  }

  const parsed = serviceSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "اطلاعات فرم معتبر نیست." };
  }

  const data = parsed.data;
  const benefits = data.benefits.filter((item) => item.title.length > 0);
  const steps = data.steps.filter((item) => item.title.length > 0);
  const gallery = data.gallery.filter((item) => item.src.length > 0);
  const faqs = data.faqs.filter((item) => item.question.length > 0 && item.answer.length > 0);

  const slug = await buildUniqueSlug(data.slug || data.title, data.id);
  const contentHtml = sanitizeContent(data.contentHtml);
  const summary = sanitizeContent(data.summary);

  const payload = {
    title: data.title,
    slug,
    shortTitle: data.shortTitle || null,
    icon: data.icon,
    summary,
    contentHtml,
    heroImage: data.heroImage || null,
    heroAlt: data.heroAlt || null,
    benefits,
    steps,
    gallery,
    ctaTitle: data.ctaTitle || null,
    ctaText: data.ctaText ? sanitizeContent(data.ctaText) : null,
    priceNote: data.priceNote || null,
    status: data.status,
    isFeatured: data.isFeatured,
    order: data.order,
    seoTitle: data.seoTitle || null,
    seoDescription: data.seoDescription || null,
    ogImage: data.ogImage || null,
    canonicalUrl: data.canonicalUrl || null,
    noIndex: data.noIndex,
  };

  let serviceId = data.id;
  let previousSlug: string | null = null;

  if (serviceId) {
    const existing = await prisma.service.findUnique({
      where: { id: serviceId },
      select: { id: true, slug: true, deletedAt: true },
    });

    if (!existing || existing.deletedAt) {
      return { error: "خدمت موردنظر پیدا نشد." };
    }

    previousSlug = existing.slug;

    await prisma.$transaction(async (tx) => {
      await tx.service.update({ where: { id: serviceId }, data: payload });
      await tx.serviceFaq.deleteMany({ where: { serviceId } });
      if (faqs.length > 0) {
        await tx.serviceFaq.createMany({
          data: faqs.map((faq, index) => ({
            serviceId: serviceId as string,
            question: faq.question,
            answer: faq.answer,
            order: index,
          })),
        });
      }
      await tx.auditLog.create({
        data: {
          userId: admin.userId as string,
          action: "update",
          entity: "service",
          entityId: serviceId as string,
          diff: { slug },
        },
      });
    });
  } else {
    const created = await prisma.$transaction(async (tx) => {
      const row = await tx.service.create({ data: payload });
      if (faqs.length > 0) {
        await tx.serviceFaq.createMany({
          data: faqs.map((faq, index) => ({
            serviceId: row.id,
            question: faq.question,
            answer: faq.answer,
            order: index,
          })),
        });
      }
      await tx.auditLog.create({
        data: {
          userId: admin.userId as string,
          action: "create",
          entity: "service",
          entityId: row.id,
          diff: { slug },
        },
      });
      return row;
    });

    serviceId = created.id;
  }

  updateTag("services");
  updateTag(`service-${slug}`);
  if (previousSlug && previousSlug !== slug) {
    updateTag(`service-${previousSlug}`);
  }

  redirect(`/admin/services/${serviceId}?saved=1`);
}

export async function deleteServiceAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) {
    redirect("/admin/services");
  }

  const service = await prisma.service.findUnique({
    where: { id },
    select: { slug: true, deletedAt: true },
  });

  if (!service || service.deletedAt) {
    redirect("/admin/services");
  }

  await prisma.service.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });

  updateTag("services");
  updateTag(`service-${service.slug}`);

  redirect("/admin/services");
}
