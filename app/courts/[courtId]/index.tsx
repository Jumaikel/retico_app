import { ScreenHeader } from "@/components/ui";
import { CourtDetailScreen } from "@/features/courts";
import { router } from "expo-router";

export default function CourtDetailsScreen() {
  return (
    <>
      <ScreenHeader
        title="Detalles de la Cancha"
        onBack={() => router.back()}
      />
      <CourtDetailScreen />
    </>
  );
}
