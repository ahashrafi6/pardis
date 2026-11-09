import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toPersianDigits } from "@/lib/format";

function pageHref(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}/page/${page}`;
}

function pageItems(currentPage: number, totalPages: number): Array<number | "gap"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: Array<number | "gap"> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    items.push("gap");
  }
  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }
  if (end < totalPages - 1) {
    items.push("gap");
  }
  items.push(totalPages);

  return items;
}

export function PostPagination({
  basePath,
  currentPage,
  totalPages,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav aria-label="صفحه‌بندی مقالات" className="mt-10 flex justify-center">
      <ul className="flex flex-wrap items-center gap-1.5">
        <li>
          {currentPage > 1 ? (
            <Link
              href={pageHref(basePath, currentPage - 1)}
              rel="prev"
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-brand-navy transition hover:border-orange-200 hover:text-brand-orange"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              قبلی
            </Link>
          ) : (
            <span className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-100 bg-slate-50 px-3 text-xs font-bold text-slate-300">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              قبلی
            </span>
          )}
        </li>

        {pageItems(currentPage, totalPages).map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} className="px-1 text-sm text-slate-400" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={pageHref(basePath, item)}
                aria-current={item === currentPage ? "page" : undefined}
                aria-label={`صفحه ${toPersianDigits(item)}`}
                className={`grid h-10 min-w-10 place-items-center rounded-xl border px-2 text-xs font-bold transition ${
                  item === currentPage
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-slate-200 bg-white text-brand-navy hover:border-orange-200 hover:text-brand-orange"
                }`}
              >
                {toPersianDigits(item)}
              </Link>
            </li>
          ),
        )}

        <li>
          {currentPage < totalPages ? (
            <Link
              href={pageHref(basePath, currentPage + 1)}
              rel="next"
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-brand-navy transition hover:border-orange-200 hover:text-brand-orange"
            >
              بعدی
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-100 bg-slate-50 px-3 text-xs font-bold text-slate-300">
              بعدی
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
