"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { normalizeSlug } from "@/lib/slug";

const categorySchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(2, "عنوان دسته‌بندی را وارد کنید.").max(120),
  slug: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(500).optional().default(""),
  order: z.coerce.number().int().min(0).max(999),
});

function errorRedirect(message: string): never {
  redirect(`/admin/categories?error=${encodeURIComponent(message)}`);
}

async function buildUniqueSlug(desired: string, currentId?: string): Promise<string> {
  const base = normalizeSlug(desired) || "category";
  let candidate = base;
  let counter = 2;

  while (counter < 100) {
    const existing = await prisma.category.findFirst({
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

export async function saveCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    id: String(formData.get("id") ?? "").trim() || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    order: formData.get("order"),
  });

  if (!parsed.success) {
    errorRedirect(parsed.error.issues[0]?.message ?? "اطلاعات دسته‌بندی معتبر نیست.");
  }

  const data = parsed.data;
  const slug = await buildUniqueSlug(data.slug || data.title, data.id);

  if (data.id) {
    const existing = await prisma.category.findUnique({
      where: { id: data.id },
      select: { id: true, slug: true },
    });

    if (!existing) {
      errorRedirect("دسته‌بندی موردنظر پیدا نشد.");
    }

    await prisma.category.update({
      where: { id: data.id },
      data: {
        title: data.title,
        slug,
        description: data.description || null,
        order: data.order,
      },
    });

    updateTag("categories");
    updateTag("posts");
    updateTag(`category-${existing.slug}`);
    if (existing.slug !== slug) {
      updateTag(`category-${slug}`);
    }
  } else {
    await prisma.category.create({
      data: {
        title: data.title,
        slug,
        description: data.description || null,
        order: data.order,
      },
    });

    updateTag("categories");
    updateTag("posts");
    updateTag(`category-${slug}`);
  }

  redirect("/admin/categories?saved=1");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) {
    redirect("/admin/categories");
  }

  const category = await prisma.category.findUnique({
    where: { id },
    select: { slug: true, _count: { select: { posts: true } } },
  });

  if (!category) {
    redirect("/admin/categories");
  }

  if (category._count.posts > 0) {
    errorRedirect("این دسته‌بندی مقاله دارد و قابل حذف نیست. ابتدا مقالات را جابه‌جا کنید.");
  }

  await prisma.category.delete({ where: { id } });

  updateTag("categories");
  updateTag("posts");
  updateTag(`category-${category.slug}`);

  redirect("/admin/categories");
}
