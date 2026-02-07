import { View, StyleSheet } from "react-native";
import { PlanSelectionScreen } from "@/features/plans/screens";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRouter } from "expo-router";
import { colors } from "@/styles/theme";

export default function PlansScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScreenHeader title="Planes" onBack={() => router.back()} />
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
