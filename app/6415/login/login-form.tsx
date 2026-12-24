"use client";

import { useActionState } from "react";
import { LockKeyhole, Mail } from "lucide-react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <label className="grid gap-2 text-sm font-bold text-brand-navy">
        ایمیل
        <span className="relative">
          <Mail
            className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="email"
            name="email"
            required
            autoComplete="username"
            dir="ltr"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-11 pl-4 text-left text-sm font-medium text-slate-800 transition outline-none focus:border-brand-orange focus:ring-2 focus:ring-orange-100"
            placeholder="admin@example.com"
          />
        </span>
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-navy">
        رمز عبور
        <span className="relative">
          <LockKeyhole
            className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            dir="ltr"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-11 pl-4 text-left text-sm font-medium text-slate-800 transition outline-none focus:border-brand-orange focus:ring-2 focus:ring-orange-100"
            placeholder="••••••••"
          />
        </span>
      </label>

      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "در حال ورود…" : "ورود به پنل"}
      </button>
    </form>
  );
}
