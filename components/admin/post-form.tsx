"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Save } from "lucide-react";
import type { PostFormValues } from "@/lib/post-form";
import type { SavePostState } from "@/app/admin/(dashboard)/posts/actions";
import { savePostAction } from "@/app/admin/(dashboard)/posts/actions";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { MediaField } from "@/components/admin/media-field";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-orange-100";

const labelClass = "grid gap-1.5 text-xs font-bold text-brand-navy";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="font-extrabold text-brand-navy">{title}</h2>
      {description ? <p className="mt-1 mb-4 text-xs text-slate-500">{description}</p> : null}
      <div className={description ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

export type CategoryOption = {
  id: string;
  title: string;
  slug: string;
};

export function PostForm({
  initial,
  categories,
}: {
  initial: PostFormValues;
  categories: CategoryOption[];
}) {
  const [values, setValues] = useState<PostFormValues>(initial);
  const [state, formAction, isPending] = useActionState<SavePostState, FormData>(
    savePostAction,
    {},
  );

  function setField<K extends keyof PostFormValues>(key: K, value: PostFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="payload" value={JSON.stringify(values)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/posts"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-brand-orange"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            بازگشت به فهرست مقالات
          </Link>
          <h1 className="mt-2 text-xl font-black text-brand-navy">
            {initial.id ? "ویرایش مقاله" : "افزودن مقاله جدید"}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              values.status === "PUBLISHED"
                ? "bg-green-50 text-green-700"
                : values.status === "ARCHIVED"
                  ? "bg-slate-100 text-slate-500"
                  : "bg-amber-50 text-amber-700"
            }`}
          >
            {values.status === "PUBLISHED"
              ? "منتشرشده"
              : values.status === "ARCHIVED"
                ? "آرشیو"
                : "پیش‌نویس"}
          </span>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {isPending ? "در حال ذخیره…" : "ذخیره"}
          </button>
        </div>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      {categories.length === 0 ? (
        <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          هنوز دسته‌بندی ندارید.
          <Link href="/admin/categories" className="font-extrabold underline underline-offset-4">
            ساخت دسته‌بندی
          </Link>
        </p>
      ) : null}

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-5">
          <Section title="اطلاعات اصلی" description="عنوان، آدرس صفحه، دسته‌بندی و خلاصه مقاله.">
            <div className="grid gap-4">
              <label className={labelClass}>
                عنوان مقاله
                <input
                  className={inputClass}
                  value={values.title}
                  onChange={(event) => setField("title", event.target.value)}
                  required
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  آدرس صفحه (slug)
                  <input
                    className={inputClass}
                    dir="ltr"
                    value={values.slug}
                    onChange={(event) => setField("slug", event.target.value)}
                    placeholder="auto-from-title"
                  />
                  <span className="text-[11px] font-normal text-slate-400">
                    خالی بگذارید تا از عنوان ساخته شود.
                  </span>
                </label>
                <label className={labelClass}>
                  دسته‌بندی
                  <select
                    className={inputClass}
                    value={values.categoryId}
                    onChange={(event) => setField("categoryId", event.target.value)}
                    required
                  >
                    <option value="">انتخاب دسته‌بندی…</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className={labelClass}>
                خلاصه مقاله
                <textarea
                  className={inputClass}
                  rows={3}
                  maxLength={400}
                  value={values.excerpt}
                  onChange={(event) => setField("excerpt", event.target.value)}
                  required
                />
                <span className="text-[11px] font-normal text-slate-400">
                  در کارت مقاله، توضیحات متا پیش‌فرض و RSS استفاده می‌شود.
                </span>
              </label>
            </div>
          </Section>

          <Section
            title="محتوا"
            description="تیترهای سطح ۲ و ۳ به‌صورت خودکار در فهرست مطالب مقاله نمایش داده می‌شوند."
          >
            <RichTextEditor
              value={values.contentHtml}
              onChange={(html) => setField("contentHtml", html)}
            />
          </Section>
        </div>

        <aside className="grid content-start gap-5">
          <Section title="انتشار">
            <div className="grid gap-4">
              <label className={labelClass}>
                وضعیت
                <select
                  className={inputClass}
                  value={values.status}
                  onChange={(event) =>
                    setField("status", event.target.value as PostFormValues["status"])
                  }
                >
                  <option value="DRAFT">پیش‌نویس</option>
                  <option value="PUBLISHED">منتشرشده</option>
                  <option value="ARCHIVED">آرشیو</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-brand-navy">
                <input
                  type="checkbox"
                  checked={values.isFeatured}
                  onChange={(event) => setField("isFeatured", event.target.checked)}
                  className="h-4 w-4 accent-[#ff8a00]"
                />
                مقاله ویژه (اولویت در بخش مقالات صفحه اصلی)
              </label>
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-6 text-slate-500">
                زمان مطالعه به‌صورت خودکار از متن مقاله محاسبه می‌شود. تاریخ انتشار هنگام اولین
                انتشار ثبت می‌شود.
              </p>
            </div>
          </Section>

          <Section
            title="تصویر شاخص"
            description="از کتابخانه انتخاب کنید یا آدرس داخلی تصویر را وارد کنید."
          >
            <div className="grid gap-3">
              <MediaField
                value={values.coverImage}
                onChange={(value) => setField("coverImage", value)}
                onSelect={(media) => {
                  if (!values.coverAlt.trim()) {
                    setField("coverAlt", media.alt);
                  }
                }}
              />
              <input
                className={inputClass}
                placeholder="متن جایگزین تصویر (alt) — الزامی"
                value={values.coverAlt}
                onChange={(event) => setField("coverAlt", event.target.value)}
              />
            </div>
          </Section>

          <Section title="سئو" description="در صورت خالی بودن، از عنوان و خلاصه استفاده می‌شود.">
            <div className="grid gap-4">
              <label className={labelClass}>
                عنوان سئو
                <input
                  className={inputClass}
                  maxLength={160}
                  value={values.seoTitle}
                  onChange={(event) => setField("seoTitle", event.target.value)}
                />
              </label>
              <label className={labelClass}>
                توضیحات متا
                <textarea
                  className={inputClass}
                  rows={3}
                  maxLength={320}
                  value={values.seoDescription}
                  onChange={(event) => setField("seoDescription", event.target.value)}
                />
              </label>
              <MediaField
                label="تصویر OG"
                value={values.ogImage}
                onChange={(value) => setField("ogImage", value)}
                placeholder="/uploads/…"
              />
              <label className={labelClass}>
                آدرس Canonical
                <input
                  className={inputClass}
                  dir="ltr"
                  placeholder="https://pardis-service.ir/blog/..."
                  value={values.canonicalUrl}
                  onChange={(event) => setField("canonicalUrl", event.target.value)}
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-brand-navy">
                <input
                  type="checkbox"
                  checked={values.noIndex}
                  onChange={(event) => setField("noIndex", event.target.checked)}
                  className="h-4 w-4 accent-[#ff8a00]"
                />
                جلوگیری از ایندکس شدن (noindex)
              </label>
            </div>
          </Section>
        </aside>
      </div>

      <div className="sticky bottom-3 z-10 mt-5 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-soft backdrop-blur">
        <span className="text-xs text-slate-500">
          {initial.id
            ? "تغییرات پس از ذخیره روی سایت اعمال می‌شود."
            : "پس از انتشار، مقاله در فهرست مقالات نمایش داده می‌شود."}
        </span>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {isPending ? "در حال ذخیره…" : "ذخیره تغییرات"}
        </button>
      </div>
    </form>
  );
}
