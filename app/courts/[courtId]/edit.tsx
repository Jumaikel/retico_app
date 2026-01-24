/**
 * Courts Edit Route
 * Ruta para editar una cancha existente
 */

import React, { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Alert, ActivityIndicator, View, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CourtUpsertScreen } from "@/features/courts/screens/CourtUpsertScreen";
import { courtService } from "@/features/courts/services/CourtService";
import type { CourtUpsertPayload } from "@/features/courts/utils/courtMappers";
import type { Court } from "@/types/entities/court.entity";
import type { CourtImage } from "@/types/entities/court_image.entity";
import type { CourtSchedule } from "@/types/entities/court_schedule.entity";
import { colors, spacing, typography } from "@/styles/theme";

export default function CourtsEditScreen() {
  const router = useRouter();
  const { courtId } = useLocalSearchParams<{ courtId: string }>();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [court, setCourt] = useState<Court | undefined>();
  const [images, setImages] = useState<CourtImage[]>([]);
  const [schedules, setSchedules] = useState<CourtSchedule[]>([]);

  // Cargar los datos de la cancha
  useEffect(() => {
    if (!courtId) {
      setError("ID de cancha no válido");
      setLoading(false);
      return;
    }

    const loadCourtData = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await courtService.getCourtWithDetails(Number(courtId));

        setCourt(result.court);
        setImages(result.images);
        setSchedules(result.schedules);
      } catch (err: any) {
        console.error("Error loading court:", err);
        setError(err.message || "No se pudo cargar la cancha");
      } finally {
        setLoading(false);
      }
    };

    loadCourtData();
  }, [courtId]);

  const handleSubmit = async (payload: CourtUpsertPayload) => {
    if (!courtId) return;

    try {
      setSubmitting(true);

      // Actualizar la cancha con el servicio
      await courtService.updateCourt(Number(courtId), payload);

      Alert.alert("Éxito", "La cancha se ha actualizado correctamente", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error("Error updating court:", error);
      Alert.alert(
        "Error",
        error.message || "No se pudo actualizar la cancha. Intente nuevamente.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      "Cancelar",
      "¿Estás seguro de que quieres cancelar? Se perderán todos los cambios.",
      [
        { text: "No", style: "cancel" },
        { text: "Sí", onPress: () => router.back() },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Cargando cancha...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !court) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>
            {error || "No se pudo cargar la cancha"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (submitting) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loadingText}>Guardando cambios...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <CourtUpsertScreen
      court={court}
      images={images}
      schedules={schedules}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing[4],
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.fontSize.base,
    color: colors.light.text.secondary,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.semantic.error.main,
    textAlign: "center",
  },
});
