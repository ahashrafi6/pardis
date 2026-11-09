import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";

export type ServiceListItem = {
  id: string;
  slug: string;
  title: string;
  shortTitle: string | null;
  icon: string;
  summary: string;
};

export type ServiceDetail = {
  id: string;
  slug: string;
  title: string;
  icon: string;
  summary: string;
  contentHtml: string;
  heroImage: string | null;
  heroAlt: string | null;
  benefits: unknown;
  steps: unknown;
  gallery: unknown;
  ctaTitle: string | null;
  ctaText: string | null;
  priceNote: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
  updatedAt: Date;
  faqs: { id: string; question: string; answer: string }[];
};

export async function getPublishedServices(): Promise<ServiceListItem[]> {
  "use cache";
  cacheTag("services");
  cacheLife("hours");

  return prisma.service.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: [{ order: "asc" }, { title: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      shortTitle: true,
      icon: true,
      summary: true,
    },
  });
}

export async function getPublishedServiceSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("services");

  const rows = await prisma.service.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: { order: "asc" },
    select: { slug: true },
  });

  return rows.map((row) => row.slug);
}

export async function getServiceBySlug(slug: string): Promise<ServiceDetail | null> {
  "use cache";
  cacheTag("services", `service-${slug}`);
  cacheLife("hours");

  return prisma.service.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    select: {
      id: true,
      slug: true,
      title: true,
      icon: true,
      summary: true,
      contentHtml: true,
      heroImage: true,
      heroAlt: true,
      benefits: true,
      steps: true,
      gallery: true,
      ctaTitle: true,
      ctaText: true,
      priceNote: true,
      seoTitle: true,
      seoDescription: true,
      ogImage: true,
      canonicalUrl: true,
      noIndex: true,
      updatedAt: true,
      faqs: {
        orderBy: { order: "asc" },
        select: { id: true, question: true, answer: true },
      },
    },
  });
}
