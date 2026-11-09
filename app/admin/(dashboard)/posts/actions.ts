"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { estimateReadingMinutes } from "@/lib/post-content";
import { sanitizeContent } from "@/lib/sanitize";
import { normalizeSlug } from "@/lib/slug";

const RESERVED_SLUGS = new Set(["category", "page", "rss.xml"]);

const internalPath = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || value.startsWith("/"), "مسیر تصویر باید داخلی باشد.");

const postSchema = z
  .object({
    id: z.string().trim().optional(),
    title: z.string().trim().min(2, "عنوان مقاله را وارد کنید.").max(160),
    slug: z.string().trim().max(160).optional().default(""),
    excerpt: z
      .string()
      .trim()
      .min(10, "خلاصه مقاله باید حداقل ۱۰ کاراکتر باشد.")
      .max(400, "خلاصه مقاله حداکثر ۴۰۰ کاراکتر است."),
    categoryId: z.string().trim().min(1, "دسته‌بندی مقاله را انتخاب کنید."),
    contentHtml: z.string().max(500_000),
    coverImage: internalPath.optional().default(""),
    coverAlt: z.string().trim().max(200).optional().default(""),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
    isFeatured: z.boolean(),
    seoTitle: z.string().trim().max(160).optional().default(""),
    seoDescription: z.string().trim().max(320).optional().default(""),
    ogImage: internalPath.optional().default(""),
    canonicalUrl: z.string().trim().max(500).optional().default(""),
    noIndex: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.coverImage && !value.coverAlt) {
      ctx.addIssue({
        code: "custom",
        path: ["coverAlt"],
        message: "برای تصویر شاخص، متن جایگزین (alt) الزامی است.",
      });
    }
  });

export type SavePostState = {
  error?: string;
  success?: string;
};

async function buildUniqueSlug(desired: string, currentId?: string): Promise<string> {
  let base = normalizeSlug(desired) || "article";
  if (RESERVED_SLUGS.has(base)) {
    base = `${base}-article`;
  }

  let candidate = base;
  let counter = 2;

  while (counter < 100) {
    const existing = await prisma.post.findFirst({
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

export async function savePostAction(
  _previousState: SavePostState,
  formData: FormData,
): Promise<SavePostState> {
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

  const parsed = postSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "اطلاعات فرم معتبر نیست." };
  }

  const data = parsed.data;

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true, slug: true },
  });

  if (!category) {
    return { error: "دسته‌بندی انتخابی معتبر نیست. ابتدا یک دسته‌بندی بسازید." };
  }

  const slug = await buildUniqueSlug(data.slug || data.title, data.id);
  const contentHtml = sanitizeContent(data.contentHtml);
  const readingMinutes = estimateReadingMinutes(contentHtml);

  let previousSlug: string | null = null;
  let previousCategorySlug: string | null = null;
  let postId = data.id;

  const commonPayload = {
    title: data.title,
    slug,
    excerpt: data.excerpt,
    contentHtml,
    categoryId: category.id,
    coverImage: data.coverImage || null,
    coverAlt: data.coverAlt || null,
    readingMinutes,
    status: data.status,
    isFeatured: data.isFeatured,
    seoTitle: data.seoTitle || null,
    seoDescription: data.seoDescription || null,
    ogImage: data.ogImage || null,
    canonicalUrl: data.canonicalUrl || null,
    noIndex: data.noIndex,
  };

  if (postId) {
    const existing = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        slug: true,
        deletedAt: true,
        publishedAt: true,
        category: { select: { slug: true } },
      },
    });

    if (!existing || existing.deletedAt) {
      return { error: "مقاله موردنظر پیدا نشد." };
    }

    previousSlug = existing.slug;
    previousCategorySlug = existing.category.slug;

    const publishedAt =
      data.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : undefined;

    await prisma.$transaction(async (tx) => {
      await tx.post.update({
        where: { id: postId as string },
        data: {
          ...commonPayload,
          ...(publishedAt ? { publishedAt } : {}),
        },
      });
      await tx.auditLog.create({
        data: {
          userId: admin.userId as string,
          action: "update",
          entity: "post",
          entityId: postId as string,
          diff: { slug },
        },
      });
    });
  } else {
    const publishedAt = data.status === "PUBLISHED" ? new Date() : null;

    const created = await prisma.$transaction(async (tx) => {
      const row = await tx.post.create({
        data: {
          ...commonPayload,
          publishedAt,
          authorId: admin.userId as string,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: admin.userId as string,
          action: "create",
          entity: "post",
          entityId: row.id,
          diff: { slug },
        },
      });

      return row;
    });

    postId = created.id;
  }

  updateTag("posts");
  updateTag("categories");
  updateTag(`post-${slug}`);
  if (previousSlug && previousSlug !== slug) {
    updateTag(`post-${previousSlug}`);
  }
  updateTag(`category-${category.slug}`);
  if (previousCategorySlug && previousCategorySlug !== category.slug) {
    updateTag(`category-${previousCategorySlug}`);
  }

  redirect(`/admin/posts/${postId}?saved=1`);
}

export async function deletePostAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) {
    redirect("/admin/posts");
  }

  const post = await prisma.post.findUnique({
    where: { id },
    select: { slug: true, deletedAt: true, category: { select: { slug: true } } },
  });

  if (!post || post.deletedAt) {
    redirect("/admin/posts");
  }

  await prisma.post.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });

  updateTag("posts");
  updateTag("categories");
  updateTag(`post-${post.slug}`);
  updateTag(`category-${post.category.slug}`);

  redirect("/admin/posts");
}
