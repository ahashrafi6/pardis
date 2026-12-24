import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BlogArchive } from "@/components/site/blog-archive";
import { BlogListJsonLd } from "@/components/site/blog-jsonld";
import { parsePageParam } from "@/lib/blog-pagination";
import { toPersianDigits } from "@/lib/format";
import { getCategoryBySlug, getPublishedCategories, getPublishedPosts } from "@/lib/queries/posts";

type PageProps = {
  params: Promise<{ slug: string; page: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, page: rawPage } = await params;
  const page = parsePageParam(rawPage);
  const category = await getCategoryBySlug(slug);

  if (!category || !page) {
    notFound();
  }

  const { totalPages } = await getPublishedPosts({ page: 1, categorySlug: category.slug });
  if (page > totalPages) {
    notFound();
  }

  const title = `${category.seoTitle ?? `مقالات ${category.title}`} – صفحه ${toPersianDigits(page)}`;
  const description =
    category.seoDescription ??
    `صفحه ${toPersianDigits(page)} آرشیو مقالات ${category.title} در پردیس سرویس.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/blog/category/${category.slug}/page/${page}`,
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/blog/category/${category.slug}/page/${page}`,
    },
  };
}

export default function BlogCategoryPaginatedPage({ params }: PageProps) {
  return (
    <Suspense fallback={<BlogListSkeleton />}>
      <BlogCategoryPaginatedContent params={params} />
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

async function BlogCategoryPaginatedContent({ params }: PageProps) {
  const { slug, page: rawPage } = await params;
  const page = parsePageParam(rawPage);
  const category = await getCategoryBySlug(slug);

  if (!category || !page) {
    notFound();
  }

  const [{ posts, totalPages }, categories] = await Promise.all([
    getPublishedPosts({ page, categorySlug: category.slug }),
    getPublishedCategories(),
  ]);

  if (page > totalPages) {
    notFound();
  }

  return (
    <>
      <BlogArchive
        title={`مقالات ${category.title} – صفحه ${toPersianDigits(page)}`}
        description={
          category.description ??
          `آرشیو مقالات دسته ${category.title} در پردیس سرویس؛ راهنمای انتخاب، هزینه و اجرای خدمات ساختمانی.`
        }
        breadcrumb={[
          { label: "مقالات", href: "/blog" },
          { label: category.title, href: `/blog/category/${category.slug}` },
          { label: `صفحه ${toPersianDigits(page)}` },
        ]}
        categories={categories}
        activeCategorySlug={category.slug}
        posts={posts}
        page={page}
        totalPages={totalPages}
        basePath={`/blog/category/${category.slug}`}
      />
      <BlogListJsonLd posts={posts} page={page} category={category} />
    </>
  );
}
