/**
 * Profile Screen (Admin Tab)
 * Perfil del administrador
 */

import { useRouter } from "expo-router";
import ProfileScreenAdmin from "@/features/profile/screens/ProfileScreenAdmin";

export default function AdminProfileScreen() {
  const router = useRouter();

  const handlePressSettings = () => {
    router.push("/(app)/settings");
  };

  const handlePressLogout = () => {
    router.push("/(app)/logout");
  };

  return (
    <ProfileScreenAdmin
      onPressSettings={handlePressSettings}
      onPressLogout={handlePressLogout}
    />
  );
}
