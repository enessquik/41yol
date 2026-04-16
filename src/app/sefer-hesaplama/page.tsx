import { AppPageLayout } from "@/components/ui/AppPageLayout";
import { RoutePlannerPanel } from "@/features/routes/RoutePlannerPanel";
import { getLines } from "@/lib/api/lines";
import { getStops } from "@/lib/api/stops";

export const revalidate = 60;

export default async function SeferHesaplamaPage() {
  const [stops, lines] = await Promise.all([getStops(), getLines()]);

  return (
    <AppPageLayout
      active="sefer"
      title="Sefer Hesaplama"
      description="Başlangıç ve varış durağına göre tahmini süre hesapla."
    >
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <RoutePlannerPanel stops={stops} lines={lines} />
      </section>
    </AppPageLayout>
  );
}
