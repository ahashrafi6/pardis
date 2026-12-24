import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { BLOG_POSTS_PER_PAGE } from "@/lib/blog";
import { prisma } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";

const baseUrl = siteConfig.url.replace(/\/$/, "");

function absolute(path: string): string {
  return `${baseUrl}${path}`;
}

function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / BLOG_POSTS_PER_PAGE));
}

function latestDate(dates: (Date | null | undefined)[]): Date {
  const timestamps = dates
    .filter((date): date is Date => date instanceof Date)
    .map((date) => date.getTime());

  return new Date(timestamps.length > 0 ? Math.max(...timestamps) : Date.now());
}

async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag("posts", "services", "categories");
  cacheLife("hours");

  const now = new Date();
  const indexablePostWhere = {
    status: "PUBLISHED" as const,
    deletedAt: null,
    noIndex: false,
    publishedAt: { lte: now },
  };

  const [services, posts, categories, categoryCounts] = await Promise.all([
    prisma.service.findMany({
      where: { status: "PUBLISHED", deletedAt: null, noIndex: false },
      orderBy: [{ order: "asc" }, { title: "asc" }],
      select: { slug: true, updatedAt: true },
    }),
    prisma.post.findMany({
      where: indexablePostWhere,
      orderBy: { publishedAt: "desc" },
      select: { slug: true, updatedAt: true, categoryId: true },
    }),
    prisma.category.findMany({
      orderBy: [{ order: "asc" }, { title: "asc" }],
      select: { id: true, slug: true, updatedAt: true },
    }),
    prisma.post.groupBy({
      by: ["categoryId"],
      where: indexablePostWhere,
      _count: { _all: true },
      _max: { updatedAt: true },
    }),
  ]);

  const countByCategory = new Map(categoryCounts.map((row) => [row.categoryId, row]));
  const homeLastModified = latestDate([
    ...posts.map((post) => post.updatedAt),
    ...services.map((service) => service.updatedAt),
  ]);
  const blogLastModified = latestDate(posts.map((post) => post.updatedAt));
  const servicesLastModified = latestDate(services.map((service) => service.updatedAt));

  const entries: MetadataRoute.Sitemap = [
    {
      url: absolute("/"),
      lastModified: homeLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absolute("/services"),
      lastModified: servicesLastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absolute("/blog"),
      lastModified: blogLastModified,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  for (const service of services) {
    entries.push({
      url: absolute(`/services/${service.slug}`),
      lastModified: service.updatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const post of posts) {
    entries.push({
      url: absolute(`/blog/${post.slug}`),
      lastModified: post.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  const totalPostPages = pageCount(posts.length);
  for (let page = 2; page <= totalPostPages; page += 1) {
    entries.push({
      url: absolute(`/blog/page/${page}`),
      lastModified: blogLastModified,
      changeFrequency: "weekly",
      priority: 0.4,
    });
  }

  for (const category of categories) {
    const stats = countByCategory.get(category.id);
    const postCount = stats?._count._all ?? 0;

    if (postCount === 0) {
      continue;
    }

    const lastModified = latestDate([category.updatedAt, stats?._max.updatedAt]);

    entries.push({
      url: absolute(`/blog/category/${category.slug}`),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    });

    const totalCategoryPages = pageCount(postCount);
    for (let page = 2; page <= totalCategoryPages; page += 1) {
      entries.push({
        url: absolute(`/blog/category/${category.slug}/page/${page}`),
        lastModified,
        changeFrequency: "weekly",
        priority: 0.4,
      });
    }
  }

  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  return buildSitemap();
}
