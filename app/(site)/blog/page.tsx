import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { BlogArchive } from "@/components/site/blog-archive";
import { BlogListJsonLd } from "@/components/site/blog-jsonld";
import { getPublishedCategories, getPublishedPosts } from "@/lib/queries/posts";

const title = "مقالات ساختمانی و راهنمای خانه";
const description =
  "جدیدترین مقالات پردیس سرویس درباره نقاشی، کابینت، تأسیسات، کناف، برق و بازسازی ساختمان در پردیس؛ راهنمای انتخاب، هزینه و اجرای اصولی.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": "/rss.xml" },
  },
  openGraph: {
    type: "website",
    title,
    description,
    url: "/blog",
  },
};

export default function BlogIndexPage() {
  return (
    <Suspense fallback={<BlogIndexSkeleton />}>
      <BlogIndexContent />
    </Suspense>
  );
}

function BlogIndexSkeleton() {
  return (
    <div className="pt-28">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="h-10 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

async function BlogIndexContent() {
  await io();

  const [{ posts, totalPages }, categories] = await Promise.all([
    getPublishedPosts({ page: 1 }),
    getPublishedCategories(),
  ]);

  return (
    <>
      <BlogArchive
        title="مقالات پردیس سرویس"
        description="راهنماهای کاربردی برای انتخاب، اجرا و نگهداری خدمات ساختمانی؛ نوشته‌شده توسط کارشناسان پردیس سرویس."
        breadcrumb={[{ label: "مقالات" }]}
        categories={categories}
        posts={posts}
        page={1}
        totalPages={totalPages}
        basePath="/blog"
      />
      <BlogListJsonLd posts={posts} page={1} />
    </>
  );
}
