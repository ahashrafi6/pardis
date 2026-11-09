"use client";

import { Trash2 } from "lucide-react";
import { deletePostAction } from "@/app/admin/(dashboard)/posts/actions";

export function DeletePostButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deletePostAction}
      onSubmit={(event) => {
        if (!window.confirm(`مقاله «${title}» حذف شود؟ این کار مقاله را از سایت برمی‌دارد.`)) {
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
        حذف مقاله
      </button>
    </form>
  );
}
