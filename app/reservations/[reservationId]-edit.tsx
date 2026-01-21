/**
 * Edit Reservation Screen
 * Reprogramar o editar reserva
 */

import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";

export default function EditReservationScreen() {
  const { reservationId } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reprogramar Reserva</Text>
      <Text style={styles.description}>
        Reservation ID: {reservationId} - Por implementar
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[8],
  },
  title: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
});
