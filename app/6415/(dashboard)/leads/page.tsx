import type { Metadata } from "next";
import { connection } from "next/server";
import { Inbox, MessageSquareText, Phone } from "lucide-react";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "درخواست‌های مشاوره",
};

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});

const statusLabel = {
  NEW: "جدید",
  IN_PROGRESS: "در حال پیگیری",
  DONE: "انجام‌شده",
} as const;

const statusClass = {
  NEW: "bg-orange-50 text-orange-700",
  IN_PROGRESS: "bg-blue-50 text-blue-700",
  DONE: "bg-green-50 text-green-700",
} as const;

export default async function AdminLeadsPage() {
  await connection();

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      phone: true,
      message: true,
      sourcePage: true,
      status: true,
      createdAt: true,
      service: { select: { title: true } },
    },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-brand-navy">درخواست‌های مشاوره</h1>
          <p className="mt-1 text-sm text-slate-500">
            درخواست‌های ثبت‌شده از فرم تماس سایت. {leads.length} مورد نمایش داده می‌شود.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-500 shadow-sm">
          <Inbox className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          فقط مشاهده
        </span>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <ul className="divide-y divide-slate-100">
          {leads.map((lead) => (
            <li key={lead.id} className="grid gap-3 p-4 sm:grid-cols-[220px_minmax(0,1fr)_auto]">
              <div>
                <a
                  href={`tel:${lead.phone}`}
                  dir="ltr"
                  className="inline-flex items-center gap-2 text-sm font-black text-brand-navy transition hover:text-brand-orange"
                >
                  <Phone className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  {lead.phone}
                </a>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {dateFormatter.format(lead.createdAt)}
                </p>
                <p className="mt-1 truncate text-[10px] text-slate-400" dir="ltr">
                  {lead.sourcePage}
                </p>
              </div>

              <div className="min-w-0">
                {lead.message ? (
                  <p className="text-sm leading-7 text-slate-600">{lead.message}</p>
                ) : (
                  <p className="text-xs text-slate-400">توضیحی ثبت نشده است.</p>
                )}
                {lead.service ? (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-brand-pale px-2 py-0.5 text-[10px] font-bold text-brand-navy">
                    <MessageSquareText className="h-3 w-3" aria-hidden="true" />
                    {lead.service.title}
                  </p>
                ) : null}
              </div>

              <div>
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass[lead.status]}`}
                >
                  {statusLabel[lead.status]}
                </span>
              </div>
            </li>
          ))}
          {leads.length === 0 ? (
            <li className="p-10 text-center text-sm text-slate-500">
              هنوز درخواست مشاوره‌ای ثبت نشده است.
            </li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
