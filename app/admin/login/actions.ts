"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { verifyCredentials } from "@/lib/auth";
import { isRateLimited, registerFailedAttempt, clearAttempts } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "ایمیل و رمز عبور را وارد کنید." };
  }

  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "local";
  const key = `${ip}:${email}`;

  if (isRateLimited(key)) {
    return { error: "تلاش‌های ناموفق زیاد بود. حدود ۱۵ دقیقه دیگر دوباره تلاش کنید." };
  }

  const admin = await verifyCredentials(email, password);
  if (!admin) {
    registerFailedAttempt(key);
    return { error: "ایمیل یا رمز عبور نادرست است." };
  }

  clearAttempts(key);

  const session = await getSession();
  session.userId = admin.userId;
  session.email = admin.email;
  session.name = admin.name;
  session.role = admin.role;
  await session.save();

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const session = await getSession();
  session.destroy();
  redirect("/admin/login");
}
