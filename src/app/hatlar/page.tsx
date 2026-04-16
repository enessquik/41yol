import { AppPageLayout } from "@/components/ui/AppPageLayout";
import { LinesPanel } from "@/features/lines/LinesPanel";
import { getLines } from "@/lib/api/lines";

export const revalidate = 60;

export default async function HatlarPage() {
  const lines = await getLines();

  return (
    <AppPageLayout
      active="hatlar"
      title="Hatlar"
      description="Tüm hatları ara ve hızlıca görüntüle."
    >
      <LinesPanel lines={lines} />
    </AppPageLayout>
  );
}
