import { AppPageLayout } from "@/components/ui/AppPageLayout";
import { StopSearchPanel } from "@/features/stops/StopSearchPanel";
import { getStops } from "@/lib/api/stops";

export const revalidate = 60;

export default async function DuraklarPage() {
  const stops = await getStops();

  return (
    <AppPageLayout
      active="duraklar"
      title="Duraklar"
      description="Durak ara, listeden seç ve haritada odakla."
    >
      <StopSearchPanel stops={stops} />
    </AppPageLayout>
  );
}
