import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { BlogGrid } from "@/components/site/blog-grid";
import { PostPagination } from "@/components/site/post-pagination";
import type { CategoryWithCount, PostListItem } from "@/lib/queries/posts";
import { toPersianDigits } from "@/lib/format";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function BlogArchive({
  title,
  description,
  breadcrumb,
  categories,
  activeCategorySlug,
  posts,
  page,
  totalPages,
  basePath,
  emptyMessage,
}: {
  title: string;
  description: string;
  breadcrumb: BreadcrumbItem[];
  categories: CategoryWithCount[];
  activeCategorySlug?: string;
  posts: PostListItem[];
  page: number;
  totalPages: number;
  basePath: string;
  emptyMessage?: string;
}) {
  return (
    <>
      <section className="relative overflow-hidden bg-brand-navy pt-28 pb-12 text-white">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,138,0,0.18),transparent_45%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <nav aria-label="مسیر صفحه" className="text-xs font-semibold text-blue-100">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="transition hover:text-brand-orange">
                  خانه
                </Link>
              </li>
              {breadcrumb.map((item, index) => {
                const isLast = index === breadcrumb.length - 1;
                return (
                  <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.href && !isLast ? (
                      <Link href={item.href} className="transition hover:text-brand-orange">
                        {item.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className={isLast ? "text-orange-200" : undefined}
                      >
                        {item.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <h1 className="mt-5 text-3xl font-black sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-blue-100 sm:text-base">
            {description}
          </p>
        </div>
      </section>

      <section className="px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-7xl">
          {categories.length > 0 ? (
            <div
              className="mb-8 flex gap-2 overflow-x-auto pb-1"
              role="navigation"
              aria-label="دسته‌بندی مقالات"
            >
              <Link
                href="/blog"
                aria-current={!activeCategorySlug ? "page" : undefined}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  !activeCategorySlug
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-brand-orange"
                }`}
              >
                همه مقالات
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/blog/category/${category.slug}`}
                  aria-current={activeCategorySlug === category.slug ? "page" : undefined}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                    activeCategorySlug === category.slug
                      ? "border-brand-orange bg-brand-orange text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-brand-orange"
                  }`}
                >
                  {category.title}
                  <span className="mr-1.5 text-[10px] opacity-70">
                    ({toPersianDigits(category.postCount)})
                  </span>
                </Link>
              ))}
            </div>
          ) : null}

          <BlogGrid posts={posts} emptyMessage={emptyMessage} />

          <PostPagination basePath={basePath} currentPage={page} totalPages={totalPages} />
        </div>
      </section>

      <section className="px-5 pb-14 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 rounded-3xl bg-brand-pale px-6 py-8 text-center sm:flex-row sm:text-right">
          <div>
            <h2 className="text-xl font-black text-brand-navy">
              برای پروژه ساختمانی خود مشاوره بگیرید
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              کارشناسان پردیس سرویس در انتخاب روش اجرا و برآورد هزینه کنار شما هستند.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
          >
            مشاهده خدمات
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
