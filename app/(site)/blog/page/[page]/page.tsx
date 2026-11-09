import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BlogArchive } from "@/components/site/blog-archive";
import { BlogListJsonLd } from "@/components/site/blog-jsonld";
import { parsePageParam } from "@/lib/blog-pagination";
import { toPersianDigits } from "@/lib/format";
import { getPublishedCategories, getPublishedPosts } from "@/lib/queries/posts";

type PageProps = {
  params: Promise<{ page: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { page: rawPage } = await params;
  const page = parsePageParam(rawPage);

  if (!page) {
    notFound();
  }

  const { totalPages } = await getPublishedPosts({ page: 1 });
  if (page > totalPages) {
    notFound();
  }

  const title = `مقالات ساختمانی – صفحه ${toPersianDigits(page)}`;
  const description =
    "آرشیو مقالات پردیس سرویس درباره خدمات ساختمانی، بازسازی، تأسیسات و نگهداری خانه در پردیس.";

  return {
    title,
    description,
    alternates: {
      canonical: `/blog/page/${page}`,
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/blog/page/${page}`,
    },
  };
}

export default function BlogPaginatedPage({ params }: PageProps) {
  return (
    <Suspense fallback={<BlogListSkeleton />}>
      <BlogPaginatedContent params={params} />
    </Suspense>
  );
}

function BlogListSkeleton() {
  return (
    <div className="bg-white pt-28">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 h-10 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function BlogPaginatedContent({ params }: PageProps) {
  const { page: rawPage } = await params;
  const page = parsePageParam(rawPage);

  if (!page) {
    notFound();
  }

  const [{ posts, totalPages }, categories] = await Promise.all([
    getPublishedPosts({ page }),
    getPublishedCategories(),
  ]);

  if (page > totalPages) {
    notFound();
  }

  return (
    <>
      <BlogArchive
        title={`مقالات پردیس سرویس – صفحه ${toPersianDigits(page)}`}
        description="راهنماهای کاربردی برای انتخاب، اجرا و نگهداری خدمات ساختمانی؛ نوشته‌شده توسط کارشناسان پردیس سرویس."
        breadcrumb={[
          { label: "مقالات", href: "/blog" },
          { label: `صفحه ${toPersianDigits(page)}` },
        ]}
        categories={categories}
        posts={posts}
        page={page}
        totalPages={totalPages}
        basePath="/blog"
      />
      <BlogListJsonLd posts={posts} page={page} />
    </>
  );
}
