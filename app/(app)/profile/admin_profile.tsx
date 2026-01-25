/**
 * Profile Screen (Admin Tab)
 * Perfil del administrador
 */

import { useRouter } from "expo-router";
import ProfileScreen from "@/features/profile/screens/ProfileScreen";
import { AdminProfileHeaderBar } from "@/features/profile";

export default function AdminProfileScreen() {
  const router = useRouter();

  return (
    <>
      <AdminProfileHeaderBar
        title="Mi Perfil"
        onPressSettings={() => router.push("/(app)/settings")}
        onPressLeft={() => router.back()}
      />
      <ProfileScreen onPressLogout={() => router.push("/(app)/logout")} />
    </>
  );
}
