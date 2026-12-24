import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, Clock3, Phone, UserRound } from "lucide-react";
import { ConsultationTrigger } from "@/components/site/consultation-modal";
import { BlogGrid } from "@/components/site/blog-grid";
import { buildArticleContent, type TocItem } from "@/lib/post-content";
import { formatPostDate, formatReadingTime } from "@/lib/format";
import { getPostBySlug, getRelatedPosts } from "@/lib/queries/posts";
import { siteConfig } from "@/lib/site-config";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt;
  const image = post.ogImage ?? post.coverImage ?? "/images/hero-building-v2.jpg";
  const canonical = post.canonicalUrl ?? `/blog/${post.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
      types: { "application/rss+xml": "/rss.xml" },
    },
    robots: post.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      section: post.category.title,
      images: [{ url: image, alt: post.coverAlt ?? post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${siteConfig.url}${path}`;
}

function ArticleToc({ items, variant }: { items: TocItem[]; variant: "mobile" | "desktop" }) {
  if (items.length === 0) {
    return null;
  }

  const heading =
    variant === "mobile" ? (
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-brand-navy [&::-webkit-details-marker]:hidden">
        فهرست مطالب
        <ChevronDown className="h-4 w-4 text-brand-orange" aria-hidden="true" />
      </summary>
    ) : (
      <h2 className="text-sm font-extrabold text-brand-navy">فهرست مطالب</h2>
    );

  const list = (
    <ol className="mt-3 grid gap-1.5 border-t border-slate-100 pt-3 text-xs">
      {items.map((item) => (
        <li key={item.id} className={item.level === 3 ? "pr-3" : undefined}>
          <a
            href={`#${item.id}`}
            className="block rounded px-1 py-1 text-slate-600 transition hover:text-brand-orange"
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === "mobile") {
    return (
      <details className="rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
        {heading}
        {list}
      </details>
    );
  }

  return (
    <nav
      aria-label="فهرست مطالب مقاله"
      className="hidden rounded-2xl border border-slate-200 bg-white p-4 lg:block"
    >
      {heading}
      {list}
    </nav>
  );
}

export default function ArticleDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleDetail params={params} />
    </Suspense>
  );
}

function ArticleSkeleton() {
  return (
    <div className="pt-28">
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <div className="h-5 w-32 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 h-10 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 h-72 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}

async function ArticleDetail({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const related = await getRelatedPosts({
    slug: post.slug,
    categorySlug: post.category.slug,
    limit: 3,
  });
  const { html: articleHtml, toc } = buildArticleContent(post.contentHtml);
  const url = `${siteConfig.url}/blog/${post.slug}`;
  const image = post.coverImage ?? post.ogImage ?? "/images/hero-building-v2.jpg";
  const publishedIso = (post.publishedAt ?? post.updatedAt).toISOString();

  const structuredData: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "مقالات", item: `${siteConfig.url}/blog` },
        {
          "@type": "ListItem",
          position: 3,
          name: post.category.title,
          item: `${siteConfig.url}/blog/category/${post.category.slug}`,
        },
        { "@type": "ListItem", position: 4, name: post.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: post.title,
      description: post.excerpt,
      url,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      image: [absoluteUrl(image)],
      datePublished: publishedIso,
      dateModified: post.updatedAt.toISOString(),
      inLanguage: "fa-IR",
      articleSection: post.category.title,
      author: {
        "@type": "Person",
        name: post.author.name,
        url: siteConfig.url,
      },
      publisher: { "@id": `${siteConfig.url}/#organization` },
    },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-navy pt-28 pb-14 text-white">
        {post.coverImage ? (
          <>
            <Image
              src={post.coverImage}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div
              className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,12,26,0.94)_0%,rgba(3,12,26,0.82)_55%,rgba(3,12,26,0.6)_100%)]"
              aria-hidden="true"
            />
          </>
        ) : (
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,138,0,0.22),transparent_45%)]"
            aria-hidden="true"
          />
        )}

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <nav aria-label="مسیر صفحه" className="text-xs font-semibold text-blue-100">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="transition hover:text-brand-orange">
                  خانه
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link href="/blog" className="transition hover:text-brand-orange">
                  مقالات
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link
                  href={`/blog/category/${post.category.slug}`}
                  className="transition hover:text-brand-orange"
                >
                  {post.category.title}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="line-clamp-1 text-orange-200">
                {post.title}
              </li>
            </ol>
          </nav>

          <div className="mt-6 max-w-3xl">
            <Link
              href={`/blog/category/${post.category.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-orange-200 transition hover:bg-white/20"
            >
              {post.category.title}
            </Link>
            <h1 className="mt-4 text-2xl leading-tight font-black sm:text-3xl lg:text-4xl">
              {post.title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-8 text-blue-100 sm:text-base">
              {post.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-blue-100">
              {post.publishedAt ? (
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  {formatPostDate(post.publishedAt)}
                </span>
              ) : null}
              <span className="flex items-center gap-1.5">
                <Clock3 className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                {formatReadingTime(post.readingMinutes)}
              </span>
              <span className="flex items-center gap-1.5">
                <UserRound className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                {post.author.name}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <ArticleToc items={toc} variant="mobile" />

          <article className="mt-6 lg:mt-0">
            <div className="rich-text" dangerouslySetInnerHTML={{ __html: articleHtml }} />
          </article>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
            <span>
              دسته‌بندی:{" "}
              <Link
                href={`/blog/category/${post.category.slug}`}
                className="font-bold text-brand-orange transition hover:text-orange-700"
              >
                {post.category.title}
              </Link>
            </span>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 font-bold text-brand-navy transition hover:text-brand-orange"
            >
              همه مقالات
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {related.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-xl font-black text-brand-navy">مقالات مرتبط</h2>
              <div className="mt-5">
                <BlogGrid posts={related} />
              </div>
            </section>
          ) : null}
        </div>

        <aside className="grid content-start gap-4 lg:sticky lg:top-6 lg:self-start">
          <div className="hidden lg:block">
            <ArticleToc items={toc} variant="desktop" />
          </div>

          <div className="rounded-2xl bg-brand-navy p-5 text-white">
            <h2 className="text-base font-black">برای پروژه خود مشاوره بگیرید</h2>
            <p className="mt-2 text-xs leading-7 text-blue-100">
              کارشناسان پردیس سرویس برای بازدید، برآورد هزینه و انتخاب بهترین روش اجرا در کنار شما
              هستند.
            </p>
            <a
              href={siteConfig.phoneHref}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-orange-600"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              تماس با ما
            </a>
            <ConsultationTrigger className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/15">
              درخواست مشاوره
            </ConsultationTrigger>
          </div>
        </aside>
      </div>

      <section className="px-5 pb-14 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 rounded-3xl bg-brand-pale px-6 py-8 text-center sm:flex-row sm:text-right">
          <div>
            <h2 className="text-xl font-black text-brand-navy">خدمات مرتبط را از نزدیک ببینید</h2>
            <p className="mt-1 text-sm text-slate-500">
              برای هر خدمت ساختمانی یک صفحه اختصاصی با جزئیات، مراحل اجرا و سوالات متداول داریم.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
          >
            همه خدمات
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
