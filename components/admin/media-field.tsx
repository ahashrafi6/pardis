"use client";

import { useState } from "react";
import { Images } from "lucide-react";
import type { MediaItem } from "@/lib/media-item";
import { MediaPickerDialog } from "@/components/admin/media-picker";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-orange-100";

export function MediaField({
  value,
  onChange,
  onSelect,
  label,
  placeholder = "/uploads/…",
  description,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (item: MediaItem) => void;
  label?: string;
  placeholder?: string;
  description?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="grid gap-2">
      {label ? <span className="text-xs font-bold text-brand-navy">{label}</span> : null}

      <div className="flex items-center gap-2">
        <input
          className={inputClass}
          dir="ltr"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-bold text-brand-navy transition hover:bg-orange-50 hover:text-brand-orange"
        >
          <Images className="h-4 w-4" aria-hidden="true" />
          {compact ? <span className="sr-only">انتخاب از کتابخانه</span> : "کتابخانه"}
        </button>
      </div>

      {description ? <p className="text-[11px] text-slate-500">{description}</p> : null}

      {value ? (
        <div
          className="h-28 rounded-xl border border-slate-200 bg-slate-100 bg-cover bg-center"
          style={{ backgroundImage: `url(${value})` }}
          role="img"
          aria-label="پیش‌نمایش تصویر"
        />
      ) : null}

      <MediaPickerDialog
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(item) => {
          onChange(item.path);
          onSelect?.(item);
        }}
      />
    </div>
  );
}
