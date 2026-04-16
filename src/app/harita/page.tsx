import { AppPageLayout } from "@/components/ui/AppPageLayout";
import { MapView } from "@/features/map/MapView";
import { getStops } from "@/lib/api/stops";

export const revalidate = 60;

export default async function HaritaPage() {
  const stops = await getStops();

  return (
    <AppPageLayout
      active="harita"
      title="Harita"
      description="Durakları haritada incele ve seçili durağa odaklan."
    >
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <MapView stops={stops} />
      </section>
    </AppPageLayout>
  );
}
