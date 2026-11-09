"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, Save, Trash2 } from "lucide-react";
import { services as iconServices } from "@/lib/site-config";
import type { ServiceFormValues } from "@/lib/service-form";
import type { SaveServiceState } from "@/app/admin/(dashboard)/services/actions";
import { saveServiceAction } from "@/app/admin/(dashboard)/services/actions";
import { RichTextEditor } from "@/components/admin/rich-text-editor";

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

function EmptyHint({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">{children}</p>;
}

export function ServiceForm({ initial }: { initial: ServiceFormValues }) {
  const [values, setValues] = useState<ServiceFormValues>(initial);
  const [state, formAction, isPending] = useActionState<SaveServiceState, FormData>(
    saveServiceAction,
    {},
  );

  function setField<K extends keyof ServiceFormValues>(key: K, value: ServiceFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  const previewImage = values.heroImage.startsWith("/") ? values.heroImage : null;

  return (
    <form action={formAction}>
      <input type="hidden" name="payload" value={JSON.stringify(values)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/services"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-brand-orange"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            بازگشت به فهرست خدمات
          </Link>
          <h1 className="mt-2 text-xl font-black text-brand-navy">
            {initial.id ? "ویرایش خدمت" : "افزودن خدمت جدید"}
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

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-5">
          <Section title="اطلاعات اصلی" description="عنوان، آدرس صفحه و معرفی کوتاه خدمت.">
            <div className="grid gap-4">
              <label className={labelClass}>
                عنوان خدمت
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
                  عنوان کوتاه (کارت)
                  <input
                    className={inputClass}
                    value={values.shortTitle}
                    onChange={(event) => setField("shortTitle", event.target.value)}
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  آیکون
                  <select
                    className={inputClass}
                    value={values.icon}
                    onChange={(event) => setField("icon", event.target.value)}
                  >
                    {iconServices.map((item) => (
                      <option key={item.icon} value={item.icon}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  ترتیب نمایش
                  <input
                    type="number"
                    min={0}
                    max={999}
                    className={inputClass}
                    dir="ltr"
                    value={values.order}
                    onChange={(event) => setField("order", event.target.value)}
                  />
                </label>
              </div>

              <label className={labelClass}>
                خلاصه خدمت
                <textarea
                  className={inputClass}
                  rows={3}
                  maxLength={500}
                  value={values.summary}
                  onChange={(event) => setField("summary", event.target.value)}
                  required
                />
                <span className="text-[11px] font-normal text-slate-400">
                  در کارت خدمات و توضیحات متا پیش‌فرض استفاده می‌شود.
                </span>
              </label>
            </div>
          </Section>

          <Section title="توضیحات کامل" description="محتوای اصلی صفحه خدمت با تیتر و لیست.">
            <RichTextEditor
              value={values.contentHtml}
              onChange={(html) => setField("contentHtml", html)}
            />
          </Section>

          <Section title="مزایا" description="هر مورد یک عنوان و توضیح کوتاه دارد.">
            <div className="grid gap-3">
              {values.benefits.map((item, index) => (
                <div
                  key={`benefit-${index}`}
                  className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-[200px_1fr_auto]"
                >
                  <input
                    className={inputClass}
                    placeholder="عنوان مزیت"
                    value={item.title}
                    onChange={(event) =>
                      setField(
                        "benefits",
                        values.benefits.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, title: event.target.value } : row,
                        ),
                      )
                    }
                  />
                  <input
                    className={inputClass}
                    placeholder="توضیح"
                    value={item.description}
                    onChange={(event) =>
                      setField(
                        "benefits",
                        values.benefits.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, description: event.target.value } : row,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="حذف مزیت"
                    onClick={() =>
                      setField(
                        "benefits",
                        values.benefits.filter((_, rowIndex) => rowIndex !== index),
                      )
                    }
                    className="grid h-10 w-10 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {values.benefits.length === 0 ? <EmptyHint>موردی ثبت نشده است.</EmptyHint> : null}
              <button
                type="button"
                onClick={() =>
                  setField("benefits", [...values.benefits, { title: "", description: "" }])
                }
                className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-brand-navy transition hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> افزودن مزیت
              </button>
            </div>
          </Section>

          <Section
            title="مراحل انجام کار"
            description="ترتیب مراحل به‌صورت شماره‌دار نمایش داده می‌شود."
          >
            <div className="grid gap-3">
              {values.steps.map((item, index) => (
                <div
                  key={`step-${index}`}
                  className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-[200px_1fr_auto]"
                >
                  <input
                    className={inputClass}
                    placeholder={`عنوان مرحله ${index + 1}`}
                    value={item.title}
                    onChange={(event) =>
                      setField(
                        "steps",
                        values.steps.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, title: event.target.value } : row,
                        ),
                      )
                    }
                  />
                  <input
                    className={inputClass}
                    placeholder="توضیح مرحله"
                    value={item.description}
                    onChange={(event) =>
                      setField(
                        "steps",
                        values.steps.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, description: event.target.value } : row,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="حذف مرحله"
                    onClick={() =>
                      setField(
                        "steps",
                        values.steps.filter((_, rowIndex) => rowIndex !== index),
                      )
                    }
                    className="grid h-10 w-10 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {values.steps.length === 0 ? <EmptyHint>مرحله‌ای ثبت نشده است.</EmptyHint> : null}
              <button
                type="button"
                onClick={() => setField("steps", [...values.steps, { title: "", description: "" }])}
                className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-brand-navy transition hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> افزودن مرحله
              </button>
            </div>
          </Section>

          <Section
            title="گالری تصاویر"
            description="فقط مسیر داخلی تصویر مثل /images/example.jpg پذیرفته می‌شود."
          >
            <div className="grid gap-3">
              {values.gallery.map((item, index) => (
                <div key={`gallery-${index}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    className={inputClass}
                    dir="ltr"
                    placeholder="/images/example.jpg"
                    value={item.src}
                    onChange={(event) =>
                      setField(
                        "gallery",
                        values.gallery.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, src: event.target.value } : row,
                        ),
                      )
                    }
                  />
                  <input
                    className={inputClass}
                    placeholder="متن جایگزین تصویر (alt)"
                    value={item.alt}
                    onChange={(event) =>
                      setField(
                        "gallery",
                        values.gallery.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, alt: event.target.value } : row,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="حذف تصویر"
                    onClick={() =>
                      setField(
                        "gallery",
                        values.gallery.filter((_, rowIndex) => rowIndex !== index),
                      )
                    }
                    className="grid h-10 w-10 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {values.gallery.length === 0 ? <EmptyHint>تصویری اضافه نشده است.</EmptyHint> : null}
              <button
                type="button"
                onClick={() => setField("gallery", [...values.gallery, { src: "", alt: "" }])}
                className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-brand-navy transition hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> افزودن تصویر
              </button>
            </div>
          </Section>

          <Section
            title="سوالات متداول"
            description="این سوالات در انتهای صفحه و در داده ساختاریافته FAQ نمایش داده می‌شوند."
          >
            <div className="grid gap-3">
              {values.faqs.map((item, index) => (
                <div
                  key={`faq-${index}`}
                  className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      className={inputClass}
                      placeholder="سوال"
                      value={item.question}
                      onChange={(event) =>
                        setField(
                          "faqs",
                          values.faqs.map((row, rowIndex) =>
                            rowIndex === index ? { ...row, question: event.target.value } : row,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      aria-label="حذف سوال"
                      onClick={() =>
                        setField(
                          "faqs",
                          values.faqs.filter((_, rowIndex) => rowIndex !== index),
                        )
                      }
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <textarea
                    className={inputClass}
                    rows={3}
                    placeholder="پاسخ"
                    value={item.answer}
                    onChange={(event) =>
                      setField(
                        "faqs",
                        values.faqs.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, answer: event.target.value } : row,
                        ),
                      )
                    }
                  />
                </div>
              ))}
              {values.faqs.length === 0 ? <EmptyHint>سوالی ثبت نشده است.</EmptyHint> : null}
              <button
                type="button"
                onClick={() => setField("faqs", [...values.faqs, { question: "", answer: "" }])}
                className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-brand-navy transition hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> افزودن سوال
              </button>
            </div>
          </Section>

          <Section title="دعوت به اقدام (CTA)" description="بخش پایانی صفحه خدمت.">
            <div className="grid gap-4">
              <label className={labelClass}>
                عنوان
                <input
                  className={inputClass}
                  value={values.ctaTitle}
                  onChange={(event) => setField("ctaTitle", event.target.value)}
                />
              </label>
              <label className={labelClass}>
                متن
                <textarea
                  className={inputClass}
                  rows={2}
                  value={values.ctaText}
                  onChange={(event) => setField("ctaText", event.target.value)}
                />
              </label>
              <label className={labelClass}>
                یادداشت قیمت (اختیاری)
                <input
                  className={inputClass}
                  value={values.priceNote}
                  onChange={(event) => setField("priceNote", event.target.value)}
                  placeholder="مثلاً قیمت از متری ۲۵۰ هزار تومان"
                />
              </label>
            </div>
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
                    setField("status", event.target.value as ServiceFormValues["status"])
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
                نمایش در بخش خدمات ویژه
              </label>
            </div>
          </Section>

          <Section title="تصویر شاخص" description="آدرس تصویر داخلی سایت.">
            <div className="grid gap-3">
              <input
                className={inputClass}
                dir="ltr"
                placeholder="/images/example.jpg"
                value={values.heroImage}
                onChange={(event) => setField("heroImage", event.target.value)}
              />
              <input
                className={inputClass}
                placeholder="متن جایگزین تصویر (alt)"
                value={values.heroAlt}
                onChange={(event) => setField("heroAlt", event.target.value)}
              />
              {previewImage ? (
                <div
                  className="h-32 rounded-xl border border-slate-200 bg-slate-100 bg-cover bg-center"
                  style={{ backgroundImage: `url(${previewImage})` }}
                  role="img"
                  aria-label={values.heroAlt || "پیش‌نمایش تصویر"}
                />
              ) : null}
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
              <label className={labelClass}>
                تصویر OG
                <input
                  className={inputClass}
                  dir="ltr"
                  placeholder="/images/example.jpg"
                  value={values.ogImage}
                  onChange={(event) => setField("ogImage", event.target.value)}
                />
              </label>
              <label className={labelClass}>
                آدرس Canonical
                <input
                  className={inputClass}
                  dir="ltr"
                  placeholder="https://pardisservice.ir/services/..."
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
            : "پس از ذخیره، شناسه صفحه ساخته می‌شود."}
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
