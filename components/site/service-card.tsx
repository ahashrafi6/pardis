import Link from "next/link";
import {
  BrickWall,
  Grid3x3,
  Hammer,
  Layers,
  LayoutPanelTop,
  PaintRoller,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIconName } from "@/lib/site-config";

const iconMap = {
  "paint-roller": PaintRoller,
  cabinet: LayoutPanelTop,
  wrench: Wrench,
  layers: Layers,
  zap: Zap,
  grid: Grid3x3,
  hammer: Hammer,
  "brick-wall": BrickWall,
} satisfies Record<ServiceIconName, LucideIcon>;

type ServiceCardProps = {
  title: string;
  icon: ServiceIconName;
};

export function ServiceCard({ title, icon }: ServiceCardProps) {
  const Icon = iconMap[icon];

  return (
    // TODO(phase-02): link to /services/[slug] once service pages exist.
    <Link
      href="/#services"
      className="group flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-soft transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_14px_28px_rgba(255,138,0,0.15)]"
    >
      <Icon className="h-10 w-10 text-brand-orange" aria-hidden="true" />
      <span className="text-sm font-bold text-brand-navy">{title}</span>
    </Link>
  );
}
