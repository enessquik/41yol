import Link from "next/link";

import { AppPageLayout } from "@/components/ui/AppPageLayout";

export const revalidate = 60;

const menuTiles = [
  {
    title: "Duraklar",
    description: "Durak ara, seç ve haritada odaklan.",
    href: "/duraklar",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    title: "Hatlar",
    description: "Tüm hatları büyük listede filtrele.",
    href: "/hatlar",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    title: "Sefer Hesaplama",
    description: "Başlangıç-varış ile tahmini süre gör.",
    href: "/sefer-hesaplama",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    title: "Harita",
    description: "Durakları harita üzerinde canlı incele.",
    href: "/harita",
    gradient: "from-orange-500 to-amber-600",
  },
] as const;

export default function HomePage() {
  return (
    <AppPageLayout
      active="home"
      title="Ana Sayfa"
      description="Modül seçerek farklı sayfalara geç."
    >
      <section className="grid gap-3 sm:grid-cols-2">
        {menuTiles.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className={`rounded-3xl bg-gradient-to-br ${tile.gradient} p-6 text-white shadow-sm transition-transform hover:scale-[1.01]`}
          >
            <h2 className="text-2xl font-bold tracking-tight">{tile.title}</h2>
            <p className="mt-2 text-sm text-white/90">{tile.description}</p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-white/85">
              Sayfaya git →
            </p>
          </Link>
        ))}
      </section>
    </AppPageLayout>
  );
}
