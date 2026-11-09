import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArchive } from "@/components/site/blog-archive";
import { BlogListJsonLd } from "@/components/site/blog-jsonld";
import { getCategoryBySlug, getPublishedCategories, getPublishedPosts } from "@/lib/queries/posts";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const categories = await getPublishedCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const title = `مقالات ${category.title}`;
  const description =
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

export default async function BlogCategoryPage({ params }: PageProps) {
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
