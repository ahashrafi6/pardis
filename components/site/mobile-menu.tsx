"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { mainNav } from "@/lib/site-config";
import { useConsultation } from "@/components/site/consultation-modal";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const { openConsultation } = useConsultation();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-brand-navy transition hover:bg-slate-200"
        aria-label={open ? "بستن منو" : "باز کردن منو"}
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      <nav
        id="mobile-menu"
        aria-label="منوی موبایل"
        className={`absolute inset-x-0 top-full z-40 mt-2 rounded-xl bg-white p-4 shadow-soft ${
          open ? "block" : "hidden"
        }`}
      >
        <div className="grid gap-3 text-sm font-semibold">
          {mainNav.map((item) =>
            item.href === "/#contact" ? (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  setOpen(false);
                  openConsultation();
                }}
                className="rounded-lg px-2 py-1.5 text-right text-slate-700 transition hover:bg-orange-50 hover:text-brand-orange"
              >
                {item.label}
              </button>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1.5 text-slate-700 transition hover:bg-orange-50 hover:text-brand-orange"
              >
                {item.label}
              </Link>
            ),
          )}
        </div>
      </nav>
    </div>
  );
}
