"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check, ImageOff, Loader2, Search, X } from "lucide-react";
import { formatFileSize, type MediaItem } from "@/lib/media-item";
import { MediaUploader } from "@/components/admin/media-upload";

export function MediaPickerDialog({
  open,
  title = "انتخاب تصویر از کتابخانه",
  onClose,
  onSelect,
}: {
  open: boolean;
  title?: string;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (search: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/media?q=${encodeURIComponent(search)}&limit=120`);
      const data = (await response.json().catch(() => ({}))) as {
        items?: MediaItem[];
        error?: string;
      };

      if (response.ok) {
        setItems(data.items ?? []);
      } else {
        setError(data.error ?? "دریافت فایل‌ها انجام نشد.");
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      void load(query);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [open, query, load]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="بستن کتابخانه"
        className="absolute inset-0 cursor-default bg-brand-navy/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-4xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <h2 className="text-sm font-black text-brand-navy">{title}</h2>
          <button
            type="button"
            aria-label="بستن"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_240px]">
            <label className="relative block">
              <Search
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جستجو در نام یا متن جایگزین…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-3 text-sm transition outline-none focus:border-brand-orange focus:ring-2 focus:ring-orange-100"
              />
            </label>

            <MediaUploader
              hint="حداکثر ۵ مگابایت"
              onUploaded={(uploaded) => setItems((current) => [...uploaded, ...current])}
            />
          </div>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          {loading && items.length === 0 ? (
            <div className="grid place-items-center py-16 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            </div>
          ) : null}

          {!loading && items.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-slate-200 py-14 text-center">
              <ImageOff className="h-8 w-8 text-slate-300" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-slate-600">تصویری پیدا نشد</p>
              <p className="mt-1 text-xs text-slate-400">اولین تصویر را از کادر بالا آپلود کنید.</p>
            </div>
          ) : null}

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group block w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-right transition hover:border-brand-orange hover:shadow-md"
                >
                  <span className="relative block aspect-[4/3] bg-slate-100">
                    <Image
                      src={item.path}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 640px) 50vw, 220px"
                      className="object-cover transition group-hover:scale-[1.03]"
                    />
                    <span className="absolute inset-0 hidden place-items-center bg-brand-navy/40 text-white group-hover:grid">
                      <Check className="h-7 w-7" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="block px-2.5 py-2">
                    <span
                      className="block truncate text-[11px] font-bold text-brand-navy"
                      dir="ltr"
                    >
                      {item.filename}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-400">
                      {formatFileSize(item.sizeBytes)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
