"use client";

import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="بازگشت به بالا"
      className="fixed bottom-5 left-5 z-40 grid h-11 w-11 place-items-center rounded-full bg-brand-orange text-white shadow-lg transition hover:-translate-y-1 hover:bg-orange-600"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
