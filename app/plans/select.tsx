import { View, StyleSheet } from "react-native";
import { PlanSelectionScreen } from "@/features/plans/screens";
<<<<<<< HEAD
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRouter } from "expo-router";
import { colors } from "@/styles/theme";
=======
import { HeaderBar } from "@/features/profile";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { useActiveSubscription } from "@/features/profile/hooks";
>>>>>>> 7384e2c9985e085c6d1418397984c75ce0f73f96

export default function PlansScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const params = useLocalSearchParams<{ from?: string }>();

  // Verificar si tiene suscripción activa
  const { data: subscription } = useActiveSubscription(user?.id);

  const handleBack = () => {
    // Si viene desde gestión de suscripción, volver allí
    if (params.from === "subscription") {
      router.back();
      return;
    }

    // Si tiene suscripción pero viene de otro lado, ir a la app
    if (subscription) {
      if (router.canGoBack()) {
        router.back();
      } else if (user) {
        // Ir a home según rol
        if (user.roleId === 2 || user.roleId === 3) {
          router.replace("/(app)/(admin-tabs)/dashboard");
        } else {
          router.replace("/(app)/(player-tabs)/home");
        }
      }
      return;
    }

    // Si no tiene suscripción (viene desde login o error), volver a login
    router.replace("/login");
  };

  return (
<<<<<<< HEAD
    <View style={styles.container}>
      <ScreenHeader title="Planes" onBack={() => router.back()} />
=======
    <>
      <HeaderBar title="Planes" onPressLeft={handleBack} />
>>>>>>> 7384e2c9985e085c6d1418397984c75ce0f73f96
      <PlanSelectionScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
});
