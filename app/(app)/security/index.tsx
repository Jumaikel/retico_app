/**
 * Security Route
 * Ruta para la pantalla de seguridad
 */

import SecurityScreen from "@/features/profile/screens/SecurityScreen";

import { useRouter } from "expo-router";
import { HeaderBar } from "@/features/profile";
export default function SecurityRoute() {
  const router = useRouter();
  return (
    <>
      <HeaderBar title="Seguridad" onPressLeft={() => router.back()} />
      <SecurityScreen />
    </>
  );
}
