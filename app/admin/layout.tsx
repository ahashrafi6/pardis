import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "پنل مدیریت | پردیس سرویس",
    template: "%s | پنل مدیریت پردیس سرویس",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-100">{children}</div>;
}
