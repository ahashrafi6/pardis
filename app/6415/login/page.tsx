import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { House } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const instant = false;

export const metadata: Metadata = {
  title: "ورود به پنل مدیریت",
};

export default async function AdminLoginPage() {
  await connection();

  const admin = await getCurrentAdmin();
  if (admin) {
    redirect("/6415");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 flex items-center justify-center gap-2 text-brand-navy"
          aria-label="بازگشت به سایت پردیس سرویس"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-brand-orange">
            <House className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="text-xl font-black">پردیس سرویس</span>
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
          <h1 className="text-xl font-black text-brand-navy">ورود به پنل مدیریت</h1>
          <p className="mt-2 mb-6 text-sm text-slate-500">
            برای مدیریت خدمات و محتوای سایت وارد شوید.
          </p>
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          دسترسی این صفحه فقط برای مدیران سایت است.
        </p>
      </div>
    </main>
  );
}
