import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, CheckCircle2, FolderTree, Plus, TriangleAlert } from "lucide-react";
import { prisma } from "@/lib/db";
import { toPersianDigits } from "@/lib/format";
import { saveCategoryAction } from "@/app/6415/(dashboard)/categories/actions";
import { DeleteCategoryButton } from "@/components/admin/delete-category-button";

export const metadata: Metadata = {
  title: "دسته‌بندی مقالات",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-orange-100";

const labelClass = "grid gap-1.5 text-xs font-bold text-brand-navy";

type PageProps = {
  searchParams: Promise<{ saved?: string; error?: string }>;
};

export default async function AdminCategoriesPage({ searchParams }: PageProps) {
  await connection();

  const [{ saved, error }, categories] = await Promise.all([
    searchParams,
    prisma.category.findMany({
      orderBy: [{ order: "asc" }, { title: "asc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        order: true,
        _count: { select: { posts: { where: { deletedAt: null } } } },
      },
    }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-brand-navy">دسته‌بندی مقالات</h1>
          <p className="mt-1 text-sm text-slate-500">
            دسته‌بندی‌ها در فهرست مقالات، آدرس آرشیو و breadcrumb استفاده می‌شوند.
          </p>
        </div>
        <Link
          href="/6415/posts"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-navy transition hover:border-orange-200 hover:text-brand-orange"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          بازگشت به مقالات
        </Link>
      </div>

      {saved === "1" ? (
        <p className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          دسته‌بندی با موفقیت ذخیره شد.
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          <TriangleAlert className="h-4 w-4" aria-hidden="true" />
          {error}
        </p>
      ) : null}

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-extrabold text-brand-navy">
          <Plus className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          دسته‌بندی جدید
        </h2>
        <form action={saveCategoryAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_120px]">
          <label className={labelClass}>
            عنوان
            <input className={inputClass} name="title" required maxLength={120} />
          </label>
          <label className={labelClass}>
            آدرس (slug)
            <input className={inputClass} name="slug" dir="ltr" placeholder="auto-from-title" />
          </label>
          <label className={labelClass}>
            ترتیب
            <input
              className={inputClass}
              name="order"
              type="number"
              dir="ltr"
              defaultValue={0}
              min={0}
              max={999}
            />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>
            توضیح کوتاه
            <input className={inputClass} name="description" maxLength={500} />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
            >
              افزودن
            </button>
          </div>
        </form>
      </section>

      <div className="mt-5 grid gap-3">
        {categories.map((category) => (
          <section
            key={category.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <FolderTree className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                <span className="font-extrabold text-brand-navy">{category.title}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                  {toPersianDigits(category._count.posts)} مقاله
                </span>
                {category._count.posts > 0 ? (
                  <Link
                    href={`/blog/category/${category.slug}`}
                    target="_blank"
                    className="text-[10px] font-bold text-brand-orange transition hover:text-orange-700"
                  >
                    مشاهده آرشیو
                  </Link>
                ) : null}
              </div>
              <DeleteCategoryButton
                id={category.id}
                title={category.title}
                postCount={category._count.posts}
              />
            </div>

            <form
              action={saveCategoryAction}
              className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_120px]"
            >
              <input type="hidden" name="id" value={category.id} />
              <label className={labelClass}>
                عنوان
                <input
                  className={inputClass}
                  name="title"
                  required
                  maxLength={120}
                  defaultValue={category.title}
                />
              </label>
              <label className={labelClass}>
                آدرس (slug)
                <input className={inputClass} name="slug" dir="ltr" defaultValue={category.slug} />
              </label>
              <label className={labelClass}>
                ترتیب
                <input
                  className={inputClass}
                  name="order"
                  type="number"
                  dir="ltr"
                  min={0}
                  max={999}
                  defaultValue={category.order}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                توضیح کوتاه
                <input
                  className={inputClass}
                  name="description"
                  maxLength={500}
                  defaultValue={category.description ?? ""}
                />
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-brand-navy px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#123b69]"
                >
                  ذخیره
                </button>
              </div>
            </form>
          </section>
        ))}

        {categories.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">
            هنوز دسته‌بندی‌ای ساخته نشده است.
          </p>
        ) : null}
      </div>
    </div>
  );
}
