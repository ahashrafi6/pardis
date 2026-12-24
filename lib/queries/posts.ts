import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";
import { BLOG_POSTS_PER_PAGE } from "@/lib/blog";

export const POSTS_PER_PAGE = BLOG_POSTS_PER_PAGE;

const publishedWhere = { status: "PUBLISHED" as const, deletedAt: null };

export type PostListItem = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  coverAlt: string | null;
  publishedAt: Date | null;
  readingMinutes: number;
  category: { slug: string; title: string };
};

export type PostDetail = PostListItem & {
  contentHtml: string;
  updatedAt: Date;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
  author: { name: string };
  category: { slug: string; title: string; description: string | null };
};

export type CategoryWithCount = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  postCount: number;
};

const listSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  coverAlt: true,
  publishedAt: true,
  readingMinutes: true,
  category: { select: { slug: true, title: true } },
} as const;

export async function getPublishedPosts({
  page = 1,
  perPage = POSTS_PER_PAGE,
  categorySlug,
}: {
  page?: number;
  perPage?: number;
  categorySlug?: string;
} = {}): Promise<{ posts: PostListItem[]; total: number; totalPages: number }> {
  "use cache";
  cacheTag("posts", "categories");
  if (categorySlug) {
    cacheTag(`category-${categorySlug}`);
  }
  cacheLife("hours");

  const where = {
    ...publishedWhere,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
  };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: Math.max(0, page - 1) * perPage,
      take: perPage,
      select: listSelect,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts,
    total,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getLatestPosts(limit = 4): Promise<PostListItem[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");

  return prisma.post.findMany({
    where: publishedWhere,
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: listSelect,
  });
}

/** Chronological feed for RSS; featured posts stay pinned only on the homepage. */
export async function getFeedPosts(limit = 30): Promise<PostListItem[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");

  return prisma.post.findMany({
    where: publishedWhere,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: listSelect,
  });
}

export async function getPublishedPostSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");

  const rows = await prisma.post.findMany({
    where: publishedWhere,
    orderBy: { publishedAt: "desc" },
    select: { slug: true },
  });

  return rows.map((row) => row.slug);
}

export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  "use cache";
  cacheTag("posts", `post-${slug}`);
  cacheLife("hours");

  return prisma.post.findFirst({
    where: { slug, ...publishedWhere },
    select: {
      ...listSelect,
      contentHtml: true,
      updatedAt: true,
      seoTitle: true,
      seoDescription: true,
      ogImage: true,
      canonicalUrl: true,
      noIndex: true,
      author: { select: { name: true } },
      category: { select: { slug: true, title: true, description: true } },
    },
  });
}

export async function getRelatedPosts({
  slug,
  categorySlug,
  limit = 3,
}: {
  slug: string;
  categorySlug: string;
  limit?: number;
}): Promise<PostListItem[]> {
  "use cache";
  cacheTag("posts", "categories", `category-${categorySlug}`);
  cacheLife("hours");

  const sameCategory = await prisma.post.findMany({
    where: {
      ...publishedWhere,
      slug: { not: slug },
      category: { slug: categorySlug },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: listSelect,
  });

  if (sameCategory.length >= limit) {
    return sameCategory;
  }

  const excluded = [slug, ...sameCategory.map((post) => post.slug)];
  const fill = await prisma.post.findMany({
    where: { ...publishedWhere, slug: { notIn: excluded } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit - sameCategory.length,
    select: listSelect,
  });

  return [...sameCategory, ...fill];
}

export async function getPublishedCategories(): Promise<CategoryWithCount[]> {
  "use cache";
  cacheTag("categories", "posts");
  cacheLife("hours");

  const [categories, counts] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ order: "asc" }, { title: "asc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        seoTitle: true,
        seoDescription: true,
      },
    }),
    prisma.post.groupBy({
      by: ["categoryId"],
      where: publishedWhere,
      _count: { _all: true },
    }),
  ]);

  const countByCategory = new Map(counts.map((row) => [row.categoryId, row._count._all]));

  return categories.map((category) => ({
    ...category,
    postCount: countByCategory.get(category.id) ?? 0,
  }));
}

export async function getCategoryBySlug(slug: string): Promise<CategoryWithCount | null> {
  "use cache";
  cacheTag("categories", `category-${slug}`);
  cacheLife("hours");

  const category = await prisma.category.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      seoTitle: true,
      seoDescription: true,
      _count: { select: { posts: { where: publishedWhere } } },
    },
  });

  if (!category) {
    return null;
  }

  return {
    id: category.id,
    slug: category.slug,
    title: category.title,
    description: category.description,
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    postCount: category._count.posts,
  };
}
