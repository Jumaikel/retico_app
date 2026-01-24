/**
 * Courts Create Route
 * Ruta para crear una nueva cancha
 */

import React, { useState } from "react";
import { useRouter } from "expo-router";
import { Alert, ActivityIndicator, View, StyleSheet } from "react-native";
import { CourtUpsertScreen } from "@/features/courts/screens/CourtUpsertScreen";
import { courtService } from "@/features/courts/services/CourtService";
import type { CourtUpsertPayload } from "@/features/courts/utils/courtMappers";
import { colors } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export default function CourtsCreateScreen() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuthStore();

  const handleSubmit = async (payload: CourtUpsertPayload) => {
    if (!user) {
      Alert.alert("Error", "Debes iniciar sesión para crear una cancha");
      return;
    }

    try {
      setSubmitting(true);

      // Asignar el adminId del usuario actual
      payload.court.adminId = user.id;

      // Crear la cancha con el servicio
      await courtService.createCourt(payload);

      Alert.alert("Éxito", "La cancha se ha creado correctamente", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error("Error creating court:", error);
      Alert.alert(
        "Error",
        error.message || "No se pudo crear la cancha. Intente nuevamente.",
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

  if (submitting) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return <CourtUpsertScreen onSubmit={handleSubmit} onCancel={handleCancel} />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.light.background.secondary,
  },
});
