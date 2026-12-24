import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Clock3,
  Headset,
  Phone,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Suspense } from "react";
import { io } from "next/cache";
import { SectionHeading } from "@/components/ui/section-heading";
import { ServiceCard } from "@/components/site/service-card";
import { PostCard } from "@/components/site/post-card";
import { ConsultationTrigger } from "@/components/site/consultation-modal";
import { getPublishedServices } from "@/lib/queries/services";
import { getLatestPosts } from "@/lib/queries/posts";
import { formatPostDate, formatReadingTime } from "@/lib/format";
import { whyUs, type WhyUsIconName } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/rss.xml" },
  },
};

const whyUsIconMap = {
  headset: Headset,
  "badge-check": BadgeCheck,
  "shield-check": ShieldCheck,
  zap: Zap,
} satisfies Record<WhyUsIconName, LucideIcon>;

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeSkeleton() {
  return (
    <div className="pt-28">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="h-80 animate-pulse rounded-3xl bg-slate-100" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

async function HomeContent() {
  await io();

  const [services, posts] = await Promise.all([getPublishedServices(), getLatestPosts(4)]);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[610px] overflow-hidden pt-28 sm:min-h-[650px]">
        <Image
          src="/images/hero-building-v2.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[38%_center] md:object-center"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,12,26,0.70)_0%,rgba(3,12,26,0.58)_38%,rgba(3,12,26,0.38)_66%,rgba(3,12,26,0.20)_100%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(0deg,rgba(3,12,26,0.35)_0%,rgba(3,12,26,0)_35%,rgba(3,12,26,0)_100%)]"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid min-h-[510px] max-w-7xl items-center gap-8 px-5 pt-8 pb-16 md:grid-cols-2 md:px-8">
          <div className="order-2 flex items-end justify-center md:order-1 md:justify-start">
            <div className="relative h-[320px] w-[270px] overflow-hidden rounded-t-[48%] rounded-b-3xl border-8 border-white/60 shadow-2xl sm:h-[420px] sm:w-[340px] md:h-[470px] md:w-[370px]">
              <Image
                src="/images/hero-worker-v2.jpg"
                alt="نمونه اجرای کابینت و بازسازی آشپزخانه توسط پردیس سرویس"
                fill
                sizes="(min-width: 768px) 370px, (min-width: 640px) 340px, 270px"
                className="object-cover object-[center_25%]"
              />
              <div
                className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,35,68,0.14),transparent_45%)]"
                aria-hidden="true"
              />
              <div className="absolute right-4 bottom-4 rounded-xl bg-white/90 px-4 py-2 text-xs font-bold text-brand-navy shadow">
                متخصصان حرفه‌ای شهر پردیس
              </div>
            </div>
          </div>

          <div className="relative z-10 order-1 max-w-xl text-center md:order-2 md:text-right">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-orange-200 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-brand-orange" aria-hidden="true" />
              همراه مطمئن برای خانه و ساختمان شما
            </span>
            <h1 className="text-4xl leading-[1.5] font-black text-white sm:text-5xl lg:text-6xl">
              همه خدمات ساختمانی
              <span className="block text-brand-orange">در شهر پردیس</span>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-base leading-8 font-medium text-slate-100 sm:text-lg md:mx-0">
              بهترین متخصصان، کیفیت قابل اعتماد و قیمت مناسب؛ تمام خدمات ساختمانی مورد نیاز شما در
              پردیس، یک‌جا و در دسترس.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                href="/#services"
                className="inline-flex items-center gap-3 rounded-full bg-brand-orange px-7 py-3.5 font-bold text-white shadow-lg shadow-orange-950/40 transition hover:-translate-y-1 hover:bg-orange-600"
              >
                مشاهده خدمات <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </Link>
              <ConsultationTrigger className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 font-bold text-white backdrop-blur-sm transition hover:bg-white/20">
                <Phone className="h-4 w-4" aria-hidden="true" /> درخواست مشاوره
              </ConsultationTrigger>
            </div>
            <div className="mt-9 flex flex-wrap justify-center gap-5 text-xs font-semibold text-slate-200 md:justify-start">
              <span className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-brand-orange" aria-hidden="true" /> متخصصان
                تاییدشده
              </span>
              <span className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-brand-orange" aria-hidden="true" /> پاسخگویی سریع
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-orange" aria-hidden="true" /> کیفیت
                تضمین‌شده
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-24 bg-white px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading title="خدمات ما" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {services.map((service) => (
              <ServiceCard
                key={service.slug}
                slug={service.slug}
                title={service.shortTitle ?? service.title}
                icon={service.icon}
              />
            ))}
          </div>
          <div className="mt-7 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-orange transition hover:text-orange-700"
            >
              مشاهده همه خدمات <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Articles */}
      <section id="articles" className="scroll-mt-24 bg-brand-pale px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            title="جدیدترین مقالات"
            action={
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-orange transition hover:text-orange-700"
              >
                مشاهده همه مقالات <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={{
                  slug: post.slug,
                  title: post.title,
                  category: post.category.title,
                  image: post.coverImage ?? "/images/article-decor.jpg",
                  imageAlt: post.coverAlt ?? post.title,
                  readingTime: formatReadingTime(post.readingMinutes),
                  date: post.publishedAt ? formatPostDate(post.publishedAt) : "",
                }}
              />
            ))}
          </div>
          {posts.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
              هنوز مقاله‌ای منتشر نشده است.
            </p>
          ) : null}
        </div>
      </section>

      {/* Why us */}
      <section id="about" className="scroll-mt-24 px-5 py-12 sm:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 rounded-3xl bg-slate-50 px-5 py-8 md:grid-cols-4 md:px-8">
          {whyUs.map((item) => {
            const Icon = whyUsIconMap[item.icon];
            return (
              <div
                key={item.title}
                className="flex flex-col items-center border-slate-200 text-center md:border-r"
              >
                <Icon className="mb-3 h-9 w-9 text-brand-blue" aria-hidden="true" />
                <h3 className="font-extrabold text-brand-navy">{item.title}</h3>
                <p className="mt-2 text-xs text-slate-500">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-12 sm:px-8">
        <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-gradient-to-l from-brand-navy via-[#123b69] to-[#1c5688] px-7 py-10 text-center text-white md:flex-row md:px-12 md:text-right">
          <div
            className="absolute -top-20 -left-10 h-64 w-64 rounded-full bg-white/5"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="text-2xl font-black sm:text-3xl">نیاز به مشاوره دارید؟</h2>
            <p className="mt-3 text-sm text-blue-100">همین حالا با ما تماس بگیرید</p>
          </div>
          <ConsultationTrigger className="relative inline-flex items-center gap-3 rounded-full bg-brand-orange px-8 py-4 font-extrabold text-white shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:bg-orange-600">
            <Phone className="h-5 w-5" aria-hidden="true" /> تماس با ما
          </ConsultationTrigger>
        </div>
      </section>
    </>
  );
}
