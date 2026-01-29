/**
 * Help & Support Route
 * Ruta para la pantalla de ayuda y soporte
 */

import HelpSupportScreen from "@/features/profile/screens/HelpSupportScreen";
import { useRouter } from "expo-router";
import { HeaderBar } from "@/features/profile";

export default function HelpSupportRoute() {
  const router = useRouter();
  return (
    <>
      <HeaderBar title="Ayuda y soporte" onPressLeft={() => router.back()} />
      <HelpSupportScreen />
    </>
  );
}
