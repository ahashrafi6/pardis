import type { Metadata } from "next";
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

export default async function BlogIndexPage() {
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
