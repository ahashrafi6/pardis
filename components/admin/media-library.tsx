"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check, Copy, ImageOff, Search, Trash2 } from "lucide-react";
import { formatFileSize, type MediaItem } from "@/lib/media-item";
import { MediaUploader } from "@/components/admin/media-upload";

export function MediaLibrary({ initialItems }: { initialItems: MediaItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;

    return items.filter(
      (item) =>
        item.filename.toLowerCase().includes(needle) ||
        item.alt.toLowerCase().includes(needle) ||
        item.path.toLowerCase().includes(needle),
    );
  }, [items, query]);

  async function copyPath(item: MediaItem) {
    const absolute = `${window.location.origin}${item.path}`;

    try {
      await navigator.clipboard.writeText(absolute);
      setCopiedId(item.id);
      window.setTimeout(
        () => setCopiedId((current) => (current === item.id ? null : current)),
        2000,
      );
    } catch {
      setError("کپی آدرس انجام نشد. می‌توانید آدرس را دستی انتخاب کنید.");
    }
  }

  async function remove(item: MediaItem) {
    const confirmed = window.confirm(
      `فایل «${item.filename}» برای همیشه حذف شود؟\nاگر این تصویر در محتوای سایت استفاده شده باشد، دیگر نمایش داده نمی‌شود.`,
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    setError("");

    try {
      const response = await fetch(`/api/admin/media/${item.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "حذف فایل انجام نشد.");
        return;
      }

      setItems((current) => current.filter((row) => row.id !== item.id));
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-brand-navy">کتابخانه فایل‌ها</h1>
          <p className="mt-1 text-sm text-slate-500">
            تصاویر را اینجا آپلود کنید و از آدرس آن‌ها در خدمات، ادیتور و سئو استفاده کنید.
          </p>
        </div>
        <span className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-500 shadow-sm">
          {items.length} فایل
        </span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-black text-brand-navy">آپلود تصویر جدید</h2>
          <p className="mt-1 mb-3 text-[11px] leading-5 text-slate-500">
            فایل اصلی بدون تغییر ذخیره می‌شود. برای سئو، متن جایگزین تصویر را در فرم‌های محتوا وارد
            کنید.
          </p>
          <MediaUploader
            onUploaded={(uploaded) => setItems((current) => [...uploaded, ...current])}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <label className="relative mb-4 block">
            <Search
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجو در نام فایل، آدرس یا متن جایگزین…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-3 text-sm transition outline-none focus:border-brand-orange focus:ring-2 focus:ring-orange-100"
            />
          </label>

          {error ? (
            <p className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          {filtered.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-slate-200 py-16 text-center">
              <ImageOff className="h-8 w-8 text-slate-300" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-slate-600">
                {items.length === 0 ? "هنوز فایلی آپلود نشده است" : "فایلی با این جستجو پیدا نشد"}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {filtered.map((item) => (
                <li
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <Image
                      src={item.path}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 640px) 50vw, 220px"
                      className="object-cover"
                    />
                  </div>

                  <div className="grid gap-2 p-2.5">
                    <div>
                      <p className="truncate text-[11px] font-bold text-brand-navy" dir="ltr">
                        {item.filename}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {formatFileSize(item.sizeBytes)}
                      </p>
                      <p className="mt-1 truncate text-[10px] text-slate-400" dir="ltr">
                        {item.path}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void copyPath(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-bold text-brand-navy transition hover:bg-slate-200"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" /> کپی شد
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" /> کپی آدرس
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={`حذف ${item.filename}`}
                        disabled={deletingId === item.id}
                        onClick={() => void remove(item)}
                        className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
