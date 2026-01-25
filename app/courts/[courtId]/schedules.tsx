/**
 * Court Schedules Management Route
 * Ruta para gestionar los horarios de una cancha
 */

import React from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { CourtScheduleManagementScreen } from "@/features/courts/screens/CourtScheduleManagementScreen";
import { useCourtDetail } from "@/features/courts/hooks/useCourtDetail";
import type { ScheduleState } from "@/features/courts/hooks/useCourtScheduleManagement";
import { colors, spacing, typography } from "@/styles/theme";

export default function CourtSchedulesRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const courtId = parseInt(params.courtId as string);

  const { court, schedules, loading, error } = useCourtDetail(courtId);

  const handleSave = async (updatedSchedules: ScheduleState[]) => {
    // TODO: Implementar guardado de horarios en el repositorio
    console.log("Saving schedules for court:", courtId, updatedSchedules);

    // Simulación de guardado
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      }, 1000);
    });
  };

  const handleCancel = () => {
    router.back();
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Cargando horarios...</Text>
      </View>
    );
  }

  // Error state
  if (error || !court) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Error al cargar la cancha</Text>
        <Text style={styles.errorText}>
          {error || "No se encontró la cancha"}
        </Text>
      </View>
    );
  }

  return (
    <CourtScheduleManagementScreen
      courtId={courtId}
      courtName={court.name}
      initialSchedules={schedules}
      onSave={handleSave}
      onCancel={handleCancel}
    />
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing[6],
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[3],
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: spacing[4],
  },
  errorTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  errorText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
