import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function SectionCard({ title, description, children }: Props) {
  return (
    <section className="rounded-2xl border border-slate-700/60 bg-slate-900/70 p-5 shadow-sm">
      <header className="mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-300">{description}</p>}
      </header>
      {children}
    </section>
  );
}
