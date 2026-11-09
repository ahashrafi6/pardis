"use client";

import { Trash2 } from "lucide-react";
import { deleteCategoryAction } from "@/app/admin/(dashboard)/categories/actions";

export function DeleteCategoryButton({
  id,
  title,
  postCount,
}: {
  id: string;
  title: string;
  postCount: number;
}) {
  const disabled = postCount > 0;

  return (
    <form
      action={deleteCategoryAction}
      onSubmit={(event) => {
        if (!window.confirm(`دسته‌بندی «${title}» حذف شود؟`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={disabled}
        title={disabled ? "دسته‌بندی دارای مقاله قابل حذف نیست." : undefined}
        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        حذف
      </button>
    </form>
  );
}
