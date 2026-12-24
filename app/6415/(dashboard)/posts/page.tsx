import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, FolderTree, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatPostDate } from "@/lib/format";
import { PostList, type PostRow } from "@/components/admin/post-list";

export const metadata: Metadata = {
  title: "مدیریت مقالات",
};

export default async function AdminPostsPage() {
  await connection();

  const posts = await prisma.post.findMany({
    where: { deletedAt: null },
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      status: true,
      updatedAt: true,
      category: { select: { title: true } },
    },
  });

  const rows: PostRow[] = posts.map((post) => ({
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    status: post.status,
    categoryTitle: post.category.title,
    updatedAtLabel: formatPostDate(post.updatedAt),
  }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-brand-navy">مقالات</h1>
          <p className="mt-1 text-sm text-slate-500">
            مقاله بنویسید، دسته‌بندی کنید و منتشر کنید. {posts.length} مقاله ثبت شده است.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/6415/categories"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-navy transition hover:border-orange-200 hover:text-brand-orange"
          >
            <FolderTree className="h-4 w-4" aria-hidden="true" />
            دسته‌بندی‌ها
          </Link>
          <Link
            href="/6415/posts/new"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            مقاله جدید
          </Link>
        </div>
      </div>

      <PostList posts={rows} />

      <Link
        href="/6415"
        className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-brand-orange"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        بازگشت به داشبورد
      </Link>
    </div>
  );
}
