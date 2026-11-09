"use client";

import { Trash2 } from "lucide-react";
import { deleteServiceAction } from "@/app/admin/(dashboard)/services/actions";

export function DeleteServiceButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deleteServiceAction}
      onSubmit={(event) => {
        if (!window.confirm(`خدمت «${title}» حذف شود؟ این کار صفحه را از سایت برمی‌دارد.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        حذف خدمت
      </button>
    </form>
  );
}
