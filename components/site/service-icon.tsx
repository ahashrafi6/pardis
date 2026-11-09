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

const iconMap: Record<string, LucideIcon> = {
  "paint-roller": PaintRoller,
  cabinet: LayoutPanelTop,
  wrench: Wrench,
  layers: Layers,
  zap: Zap,
  grid: Grid3x3,
  hammer: Hammer,
  "brick-wall": BrickWall,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] ?? PaintRoller;

  return <Icon className={className} aria-hidden="true" />;
}
