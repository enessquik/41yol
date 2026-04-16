import Link from "next/link";
import { PropsWithChildren } from "react";

type AppPageLayoutProps = PropsWithChildren<{
  title: string;
  description?: string;
  active: "home" | "duraklar" | "hatlar" | "sefer" | "harita";
}>;

const links = [
  { key: "home", href: "/", label: "Ana Sayfa" },
  { key: "duraklar", href: "/duraklar", label: "Duraklar" },
  { key: "hatlar", href: "/hatlar", label: "Hatlar" },
  { key: "sefer", href: "/sefer-hesaplama", label: "Sefer" },
  { key: "harita", href: "/harita", label: "Harita" },
] as const;

export function AppPageLayout({ title, description, active, children }: AppPageLayoutProps) {
  return (
    <main className="min-h-screen bg-zinc-100 px-3 py-4 text-zinc-900 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-3">
        <header className="rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 p-4 text-white shadow-sm sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">41yol</p>
          <h1 className="mt-1 text-xl font-bold sm:text-2xl">{title}</h1>
          {description ? <p className="mt-1 text-sm text-blue-100">{description}</p> : null}
        </header>

        <nav className="grid grid-cols-5 gap-2 rounded-2xl bg-white p-2 shadow-sm">
          {links.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`rounded-xl px-2 py-2 text-center text-xs font-semibold sm:text-sm ${
                item.key === active ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {children}
      </div>
    </main>
  );
}
