/**
 * Privacy Route
 * Ruta para la pantalla de privacidad
 */

import PrivacyScreen from "@/features/profile/screens/PrivacyScreen";
import { useRouter } from "expo-router";
import { HeaderBar } from "@/features/profile";

export default function PrivacyRoute() {
  const router = useRouter();
  return (
    <>
      <HeaderBar title="Privacidad" onPressLeft={() => router.back()} />
      <PrivacyScreen />
    </>
  );
}
