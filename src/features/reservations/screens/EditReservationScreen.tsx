/**
 * EditReservationScreen
 * Permite al jugador reprogramar una reserva existente
 * Solo disponible para reservas con estado PENDIENTE o ACEPTADA
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { TimePickerField, TextField } from "@/components/ui";
import {
  useReservationDetail,
  useUpdateReservation,
} from "../hooks/useReservations";
import {
  canEditReservation,
  getEditBlockedMessage,
  validateTimeRange,
  validateDateNotInPast,
} from "../utils/reservationValidators";
import { formatTime, getTodayDate } from "../utils/reservationDateHelpers";

export function EditReservationScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const reservationId = id ? parseInt(id, 10) : null;

  const {
    data: reservation,
    isLoading,
    error,
  } = useReservationDetail(reservationId);
  const updateMutation = useUpdateReservation();

  // Form state
  const [selectedDateISO, setSelectedDateISO] = useState<string>("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [comment, setComment] = useState("");

  // Initialize form when reservation loads
  React.useEffect(() => {
    if (reservation) {
      setSelectedDateISO(reservation.dateISO);
      setStartTime(reservation.startTime);
      setEndTime(reservation.endTime);
      setComment(reservation.comment || "");
    }
  }, [reservation]);

  const handleSave = async () => {
    if (!reservationId || !reservation) return;

    // Validations
    if (!selectedDateISO) {
      Alert.alert("Error", "Debes seleccionar una fecha");
      return;
    }

    const dateValidation = validateDateNotInPast(selectedDateISO);
    if (!dateValidation.valid) {
      Alert.alert("Error", dateValidation.error);
      return;
    }

    if (!startTime || !endTime) {
      Alert.alert("Error", "Debes seleccionar la hora de inicio y fin");
      return;
    }

    const timeValidation = validateTimeRange(startTime, endTime);
    if (!timeValidation.valid) {
      Alert.alert("Error", timeValidation.error);
      return;
    }

    try {
      const success = await updateMutation.mutateAsync({
        id: reservationId,
        date: selectedDateISO,
        startTime: formatTime(startTime),
        endTime: formatTime(endTime),
        comment: comment.trim() || null,
      });

      if (success) {
        Alert.alert(
          "Reserva actualizada",
          "Tu reserva ha sido reprogramada exitosamente.",
          [{ text: "OK", onPress: () => router.back() }],
        );
      } else {
        Alert.alert("Error", "No se pudo actualizar la reserva.");
      }
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la reserva.",
      );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !reservation) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error instanceof Error
              ? error.message
              : "Reservación no encontrada"}
          </Text>
          <Button onPress={() => router.back()}>Volver</Button>
        </View>
      </SafeAreaView>
    );
  }

  // Check if can edit
  if (!canEditReservation(reservation.status)) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {getEditBlockedMessage(reservation.status)}
          </Text>
          <Button onPress={() => router.back()}>Volver</Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Reprogramar Reserva</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Court Info */}
        <Card style={styles.infoCard}>
          <Text style={styles.courtName}>{reservation.courtName}</Text>
          <Text style={styles.sportName}>{reservation.sportName}</Text>
        </Card>

        {/* Date and Time Form */}
        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Fecha y hora</Text>

          <View style={styles.formField}>
            <Text style={styles.fieldLabel}>Fecha</Text>
            <DatePickerField
              value={selectedDateISO}
              onChange={setSelectedDateISO}
              minimumDate={getTodayDate()}
              placeholder="Selecciona una fecha"
            />
          </View>

          <View style={styles.formRow}>
            <View style={styles.formFieldHalf}>
              <Text style={styles.fieldLabel}>Hora inicio</Text>
              <TimePickerField
                value={startTime}
                onChange={setStartTime}
                placeholder="HH:MM"
              />
            </View>

            <View style={styles.formFieldHalf}>
              <Text style={styles.fieldLabel}>Hora fin</Text>
              <TimePickerField
                value={endTime}
                onChange={setEndTime}
                placeholder="HH:MM"
              />
            </View>
          </View>

          <View style={styles.formField}>
            <Text style={styles.fieldLabel}>Comentario (opcional)</Text>
            <TextField
              value={comment}
              onChangeText={setComment}
              placeholder="Escribe un comentario..."
              multiline
              numberOfLines={3}
              maxLength={200}
            />
            <Text style={styles.charCount}>
              {comment.length}/200 caracteres
            </Text>
          </View>
        </Card>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoBoxText}>
            ⓘ Los cambios estarán sujetos a la disponibilidad de la cancha.
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          <Button onPress={handleSave} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Guardando..." : "Guardar cambios"}
          </Button>

          <Button
            variant="outline"
            onPress={() => router.back()}
            disabled={updateMutation.isPending}
          >
            Cancelar
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    padding: spacing[2],
    marginLeft: -spacing[2],
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
    gap: spacing[4],
  },
  errorText: {
    fontSize: typography.fontSize.md,
    color: colors.semantic.error.main,
    textAlign: "center",
  },
  infoCard: {
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  courtName: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  sportName: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  formCard: {
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  formField: {
    marginBottom: spacing[4],
  },
  formRow: {
    flexDirection: "row",
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  formFieldHalf: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  charCount: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
    textAlign: "right",
    marginTop: spacing[1],
  },
  infoBox: {
    backgroundColor: colors.light.background.tertiary,
    borderRadius: spacing[2],
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  infoBoxText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  buttonsContainer: {
    gap: spacing[3],
  },
});
