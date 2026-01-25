import ProfileScreen from "@/features/profile/screens/ProfileScreen";
import { AdminProfileHeaderBar } from "@/features/profile";
import { router } from "expo-router";

export default function PlayerProfile() {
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
