import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlogArchive } from "@/components/site/blog-archive";
import { BlogListJsonLd } from "@/components/site/blog-jsonld";
import { getCategoryBySlug, getPublishedCategories, getPublishedPosts } from "@/lib/queries/posts";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const title = category.seoTitle ?? `مقالات ${category.title}`;
  const description =
    category.seoDescription ??
    category.description ??
    `آرشیو مقالات دسته ${category.title} در پردیس سرویس؛ راهنمای انتخاب، هزینه و اجرای خدمات ساختمانی در پردیس.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/blog/category/${category.slug}`,
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/blog/category/${category.slug}`,
    },
  };
}

export default function BlogCategoryPage({ params }: PageProps) {
  return (
    <Suspense fallback={<BlogCategorySkeleton />}>
      <BlogCategoryContent params={params} />
    </Suspense>
  );
}

function BlogCategorySkeleton() {
  return (
    <div className="pt-28">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="h-5 w-32 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 h-10 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

async function BlogCategoryContent({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const [{ posts, totalPages }, categories] = await Promise.all([
    getPublishedPosts({ page: 1, categorySlug: category.slug }),
    getPublishedCategories(),
  ]);

  return (
    <>
      <BlogArchive
        title={`مقالات ${category.title}`}
        description={
          category.description ??
          `همه مقالات پردیس سرویس در دسته ${category.title}؛ راهنماهای کاربردی برای انتخاب و اجرای خدمات ساختمانی.`
        }
        breadcrumb={[{ label: "مقالات", href: "/blog" }, { label: category.title }]}
        categories={categories}
        activeCategorySlug={category.slug}
        posts={posts}
        page={1}
        totalPages={totalPages}
        basePath={`/blog/category/${category.slug}`}
        emptyMessage={`هنوز مقاله‌ای در دسته ${category.title} منتشر نشده است.`}
      />
      <BlogListJsonLd posts={posts} page={1} category={category} />
    </>
  );
}
