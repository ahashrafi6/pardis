import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import type { PostFormValues } from "@/lib/post-form";
import { PostForm } from "@/components/admin/post-form";
import { DeletePostButton } from "@/components/admin/delete-post-button";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await connection();

  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id }, select: { title: true } });

  return {
    title: post ? `ویرایش ${post.title}` : "ویرایش مقاله",
  };
}

export default async function EditPostPage({ params, searchParams }: PageProps) {
  await connection();

  const { id } = await params;
  const { saved } = await searchParams;

  const [post, categories] = await Promise.all([
    prisma.post.findUnique({ where: { id } }),
    prisma.category.findMany({
      orderBy: [{ order: "asc" }, { title: "asc" }],
      select: { id: true, title: true, slug: true },
    }),
  ]);

  if (!post || post.deletedAt) {
    notFound();
  }

  const initial: PostFormValues = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    categoryId: post.categoryId,
    contentHtml: post.contentHtml,
    coverImage: post.coverImage ?? "",
    coverAlt: post.coverAlt ?? "",
    status: post.status,
    isFeatured: post.isFeatured,
    seoTitle: post.seoTitle ?? "",
    seoDescription: post.seoDescription ?? "",
    ogImage: post.ogImage ?? "",
    canonicalUrl: post.canonicalUrl ?? "",
    noIndex: post.noIndex,
  };

  return (
    <div>
      {saved === "1" ? (
        <p className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          تغییرات با موفقیت ذخیره و روی سایت اعمال شد.
        </p>
      ) : null}

      <PostForm initial={initial} categories={categories} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <Link
          href={post.status === "PUBLISHED" ? `/blog/${post.slug}` : "/6415/posts"}
          target={post.status === "PUBLISHED" ? "_blank" : undefined}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-brand-orange"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          {post.status === "PUBLISHED" ? "مشاهده مقاله" : "بازگشت به فهرست"}
        </Link>

        <DeletePostButton id={post.id} title={post.title} />
      </div>
    </div>
  );
}
