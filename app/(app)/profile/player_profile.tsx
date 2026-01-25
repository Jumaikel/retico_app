import ProfileScreen from "@/features/profile/screens/ProfileScreen";
import { HeaderBar } from "@/features/profile";
import { router } from "expo-router";

export default function PlayerProfile() {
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
