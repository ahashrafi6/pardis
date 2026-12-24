import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, ExternalLink, Eye, FilePenLine, Plus } from "lucide-react";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "مدیریت خدمات",
};

const statusLabel = {
  PUBLISHED: "منتشرشده",
  DRAFT: "پیش‌نویس",
  ARCHIVED: "آرشیو",
} as const;

const statusClass = {
  PUBLISHED: "bg-green-50 text-green-700",
  DRAFT: "bg-amber-50 text-amber-700",
  ARCHIVED: "bg-slate-100 text-slate-500",
} as const;

export default async function AdminServicesPage() {
  await connection();

  const services = await prisma.service.findMany({
    where: { deletedAt: null },
    orderBy: [{ order: "asc" }, { title: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      summary: true,
      status: true,
      order: true,
      updatedAt: true,
    },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-brand-navy">خدمات</h1>
          <p className="mt-1 text-sm text-slate-500">
            صفحه اختصاصی هر خدمت را ویرایش کنید. {services.length} خدمت ثبت شده است.
          </p>
        </div>
        <Link
          href="/6415/services/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          خدمت جدید
        </Link>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <ul className="divide-y divide-slate-100">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-slate-50/70"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-brand-navy">{service.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusClass[service.status]}`}
                  >
                    {statusLabel[service.status]}
                  </span>
                  <span className="text-[10px] text-slate-400" dir="ltr">
                    /services/{service.slug}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 max-w-2xl text-xs text-slate-500">
                  {service.summary}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {service.status === "PUBLISHED" ? (
                  <Link
                    href={`/services/${service.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">مشاهده</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                ) : null}
                <Link
                  href={`/6415/services/${service.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-navy px-3 py-2 text-xs font-bold text-white transition hover:bg-[#123b69]"
                >
                  <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  ویرایش
                </Link>
              </div>
            </li>
          ))}
          {services.length === 0 ? (
            <li className="p-8 text-center text-sm text-slate-500">هنوز خدمتی ثبت نشده است.</li>
          ) : null}
        </ul>
      </div>

      <Link
        href="/6415"
        className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-brand-orange"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        بازگشت به داشبورد
      </Link>
    </div>
  );
}
