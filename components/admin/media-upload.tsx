"use client";

import { useRef, useState } from "react";
import { CloudUpload, Loader2 } from "lucide-react";
import type { MediaItem } from "@/lib/media-item";

const ACCEPT = ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif";

export function MediaUploader({
  onUploaded,
  hint = "JPG، PNG، WebP یا AVIF — حداکثر ۵ مگابایت",
}: {
  onUploaded?: (items: MediaItem[]) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function uploadFiles(files: File[]) {
    if (files.length === 0) return;

    setBusy(true);
    setErrors([]);

    const uploaded: MediaItem[] = [];
    const failures: string[] = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch("/api/admin/media", { method: "POST", body: formData });
        const data = (await response.json().catch(() => ({}))) as {
          item?: MediaItem;
          error?: string;
        };

        if (response.ok && data.item) {
          uploaded.push(data.item);
        } else {
          failures.push(`${file.name}: ${data.error ?? "خطا در آپلود"}`);
        }
      } catch {
        failures.push(`${file.name}: ارتباط با سرور برقرار نشد`);
      }
    }

    setBusy(false);
    setErrors(failures);

    if (uploaded.length > 0) {
      onUploaded?.(uploaded);
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!busy && event.dataTransfer.files.length > 0) {
            void uploadFiles(Array.from(event.dataTransfer.files));
          }
        }}
        className={`rounded-2xl border-2 border-dashed p-5 text-center transition ${
          dragging
            ? "border-brand-orange bg-orange-50"
            : "border-slate-200 bg-slate-50/70 hover:border-orange-300"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          onChange={(event) => {
            if (event.target.files && event.target.files.length > 0) {
              void uploadFiles(Array.from(event.target.files));
            }
          }}
        />

        <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-orange shadow-sm">
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <CloudUpload className="h-5 w-5" aria-hidden="true" />
          )}
        </span>

        <p className="mt-3 text-sm font-bold text-brand-navy">
          {busy ? "در حال آپلود…" : "تصویر را اینجا رها کنید"}
        </p>
        <p className="mt-1 text-[11px] text-slate-500">{hint}</p>

        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-brand-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-[#123b69] disabled:cursor-not-allowed disabled:opacity-60"
        >
          انتخاب فایل از سیستم
        </button>
      </div>

      {errors.length > 0 ? (
        <ul className="mt-3 grid gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
