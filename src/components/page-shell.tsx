import type { ReactNode } from "react";

interface PageShellProps {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export function PageShell({ eyebrow, title, description, children }: PageShellProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-12">
      <section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="max-w-3xl space-y-4">
          {eyebrow ? <p className="text-sm font-medium uppercase tracking-[0.24em] text-zinc-500">{eyebrow}</p> : null}
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">{title}</h1>
          <p className="text-lg leading-8 text-zinc-600">{description}</p>
        </div>
      </section>
      {children}
    </main>
  );
}
