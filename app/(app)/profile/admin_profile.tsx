/**
 * Profile Screen (Admin Tab)
 * Perfil del administrador
 */

import { useRouter } from "expo-router";
import ProfileScreen from "@/features/profile/screens/ProfileScreen";
import { HeaderBar } from "@/features/profile";

export default function AdminProfileScreen() {
  const router = useRouter();

  const handlePressFavorites = () => {
    router.push("/(app)/favorites");
  };

  return (
    <>
      <HeaderBar
        title="Mi Perfil"
        onPressSettings={() => router.push("/(app)/settings")}
        onPressLeft={() => router.back()}
      />
      <ProfileScreen
        onPressLogout={() => router.push("/(app)/logout")}
        onPressFavorites={handlePressFavorites}
      />
    </>
  );
}
