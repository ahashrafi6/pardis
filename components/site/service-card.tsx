import Link from "next/link";
import { ServiceIcon } from "@/components/site/service-icon";

type ServiceCardProps = {
  slug: string;
  title: string;
  icon: string;
};

export function ServiceCard({ slug, title, icon }: ServiceCardProps) {
  return (
    <Link
      href={`/services/${slug}`}
      className="group flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-soft transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_14px_28px_rgba(255,138,0,0.15)]"
    >
      <ServiceIcon
        name={icon}
        className="h-10 w-10 text-brand-orange transition group-hover:scale-110"
      />
      <span className="text-sm font-bold text-brand-navy">{title}</span>
    </Link>
  );
}
