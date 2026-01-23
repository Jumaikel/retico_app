/**
 * Profile Screen (Admin Tab)
 * Perfil del administrador
 */

import { useRouter } from "expo-router";
import ProfileScreenAdmin from "@/features/profile/screens/ProfileScreenAdmin";
import { View } from "react-native";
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
      <ProfileScreenAdmin onPressLogout={() => router.push("/(app)/logout")} />
    </>
  );
}
