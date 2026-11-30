import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

const LINKS = [
  { to: "/dedication", label: "Dedication" },
  { to: "/scripture", label: "Scripture" },
  { to: "/greeting", label: "Greeting" },
  { to: "/sources", label: "Sources" },
  { to: "/publish", label: "Publish" },
  { to: "/govern", label: "Govern" },
  { to: "/integrate", label: "Integrate" },
  { to: "/migrate", label: "Migrate" },
  { to: "/cycle", label: "Cycle" },
  { to: "/surfaces", label: "Surfaces" },
  { to: "/orchestra", label: "Orchestra" },
  { to: "/memory", label: "Memory" },
  { to: "/boundary", label: "Boundary" },
  { to: "/proposal", label: "Proposal" },
  { to: "/access", label: "Access" },
  { to: "/ecosystem", label: "Ecosystem" },
] as const;

export function SiteFrame({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="bg-ink text-bg">
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-4">
          <div className="flex items-baseline justify-between gap-4">
            <Link to="/" className="font-display text-xl tracking-tight">
              Meta-Grok
            </Link>
            <span className="text-sm text-bg">Review prototype</span>
          </div>
          <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {LINKS.map((link) => {
              const active = path === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={
                    active
                      ? "underline decoration-lamp decoration-2 underline-offset-4"
                      : "underline-offset-4 hover:underline"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto max-w-3xl px-4 py-6 text-sm text-muted">
          <p>
            This is a separate application. It is not installed in Grok, and it is not a change to
            xAI production. A published copy of this site is still just this site.
          </p>
        </div>
      </footer>
    </div>
  );
}

export function PageTitle({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  return (
    <header className="mb-8">
      <p className="text-sm font-semibold tracking-wide text-lamp uppercase">{kicker}</p>
      <h1 className="mt-2 text-4xl text-ink">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{lede}</p>
    </header>
  );
}
