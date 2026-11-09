"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Eye, FilePenLine } from "lucide-react";
import { toPersianDigits } from "@/lib/format";

export type PostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  categoryTitle: string;
  updatedAtLabel: string;
};

const statusLabel = {
  PUBLISHED: "منتشرشده",
  DRAFT: "پیش‌نویس",
  ARCHIVED: "آرشیو",
} as const;

const statusClass = {
  PUBLISHED: "bg-green-50 text-green-700",
  DRAFT: "bg-amber-50 text-amber-700",
  ARCHIVED: "bg-slate-100 text-slate-500",
} as const;

type Filter = "ALL" | PostRow["status"];

export function PostList({ posts }: { posts: PostRow[] }) {
  const [filter, setFilter] = useState<Filter>("ALL");

  const counts = useMemo(
    () => ({
      ALL: posts.length,
      PUBLISHED: posts.filter((post) => post.status === "PUBLISHED").length,
      DRAFT: posts.filter((post) => post.status === "DRAFT").length,
      ARCHIVED: posts.filter((post) => post.status === "ARCHIVED").length,
    }),
    [posts],
  );

  const visible = filter === "ALL" ? posts : posts.filter((post) => post.status === filter);

  const filters: Array<{ value: Filter; label: string }> = [
    { value: "ALL", label: "همه" },
    { value: "PUBLISHED", label: "منتشرشده" },
    { value: "DRAFT", label: "پیش‌نویس" },
    { value: "ARCHIVED", label: "آرشیو" },
  ];

  return (
    <>
      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            aria-pressed={filter === item.value}
            className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
              filter === item.value
                ? "border-brand-orange bg-brand-orange text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-brand-orange"
            }`}
          >
            {item.label}
            <span className="mr-1.5 text-[10px] opacity-70">
              ({toPersianDigits(counts[item.value])})
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <ul className="divide-y divide-slate-100">
          {visible.map((post) => (
            <li
              key={post.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-slate-50/70"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-brand-navy">{post.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusClass[post.status]}`}
                  >
                    {statusLabel[post.status]}
                  </span>
                  <span className="text-[10px] text-slate-400" dir="ltr">
                    /blog/{post.slug}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 max-w-2xl text-xs text-slate-500">{post.excerpt}</p>
                <p className="mt-1.5 text-[10px] text-slate-400">
                  {post.categoryTitle} · آخرین ویرایش: {post.updatedAtLabel}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {post.status === "PUBLISHED" ? (
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">مشاهده</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                ) : null}
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-navy px-3 py-2 text-xs font-bold text-white transition hover:bg-[#123b69]"
                >
                  <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  ویرایش
                </Link>
              </div>
            </li>
          ))}
          {visible.length === 0 ? (
            <li className="p-8 text-center text-sm text-slate-500">
              مقاله‌ای با این وضعیت وجود ندارد.
            </li>
          ) : null}
        </ul>
      </div>
    </>
  );
}
