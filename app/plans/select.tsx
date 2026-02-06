import { PlanSelectionScreen } from "@/features/plans/screens";
import { HeaderBar } from "@/features/profile";
import { useRouter } from "expo-router";

export default function PlansScreen() {
  const router = useRouter();

  return (
    <>
      <HeaderBar title="Planes" onPressLeft={() => router.push("/login")} />
      <PlanSelectionScreen />
    </>
  );
}
