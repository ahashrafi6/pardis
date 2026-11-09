import type { ReactNode } from "react";

type SectionHeadingProps = {
  title: string;
  action?: ReactNode;
};

export function SectionHeading({ title, action }: SectionHeadingProps) {
  return (
    <div
      className={
        action
          ? "mb-8 flex flex-wrap items-center justify-between gap-4"
          : "mb-9 flex items-center justify-center gap-4"
      }
    >
      <div className="flex items-center gap-4">
        <span className="inline-block h-0.5 w-14 bg-brand-orange" aria-hidden="true" />
        <h2 className="text-2xl font-black text-brand-navy">{title}</h2>
        <span className="inline-block h-0.5 w-14 bg-brand-orange" aria-hidden="true" />
      </div>
      {action}
    </div>
  );
}
