import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, Eye, FilePenLine, FileText, PanelsTopLeft, Plus, Users } from "lucide-react";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "داشبورد",
};

export default async function AdminDashboardPage() {
  await connection();

  const [posts, publishedPosts, draftPosts, services, leads] = await Promise.all([
    prisma.post.count({ where: { deletedAt: null } }),
    prisma.post.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
    prisma.post.count({ where: { deletedAt: null, status: "DRAFT" } }),
    prisma.service.count({ where: { deletedAt: null } }),
    prisma.lead.count(),
  ]);

  const stats = [
    { label: "کل مقالات", value: posts, icon: FileText, href: "/6415/posts" },
    { label: "مقالات منتشرشده", value: publishedPosts, icon: Eye, href: "/6415/posts" },
    { label: "پیش‌نویس مقالات", value: draftPosts, icon: FilePenLine, href: "/6415/posts" },
    { label: "کل خدمات", value: services, icon: PanelsTopLeft, href: "/6415/services" },
    { label: "درخواست‌ها", value: leads, icon: Users, href: "/6415/leads" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-brand-navy">داشبورد</h1>
          <p className="mt-1 text-sm text-slate-500">خلاصه وضعیت محتوای سایت</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/6415/posts/new"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-navy transition hover:border-orange-200 hover:text-brand-orange"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            مقاله جدید
          </Link>
          <Link
            href="/6415/services/new"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            خدمت جدید
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-soft"
            >
              <Icon className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              <span className="mt-3 block text-2xl font-black text-brand-navy">{stat.value}</span>
              <span className="text-xs font-semibold text-slate-500">{stat.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-extrabold text-brand-navy">نوشتن و انتشار مقاله</h2>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            مقاله جدید بسازید، دسته‌بندی و تصویر شاخص را انتخاب کنید و اطلاعات سئو را تکمیل کنید.
            پیش‌نویس‌ها تا زمان انتشار در سایت نمایش داده نمی‌شوند.
          </p>
          <Link
            href="/6415/posts"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-orange transition hover:text-orange-700"
          >
            مدیریت مقالات <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-extrabold text-brand-navy">ویرایش صفحات خدمات</h2>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            محتوای صفحات خدمات، شامل توضیحات، مزایا، مراحل انجام، سوالات متداول و اطلاعات سئو، از
            بخش «خدمات» قابل ویرایش است.
          </p>
          <Link
            href="/6415/services"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-orange transition hover:text-orange-700"
          >
            مدیریت خدمات <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
