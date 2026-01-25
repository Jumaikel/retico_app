/**
 * CourtScheduleManagementScreen
 * Pantalla para gestionar los horarios de una cancha
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui";
import { CourtSchedulesCard } from "../components/CourtsFormComponents";
import { useCourtScheduleManagement } from "../hooks/useCourtScheduleManagement";
import type { CourtSchedule } from "../types/courtSchedule";
import type { ScheduleState } from "../hooks/useCourtScheduleManagement";
import { colors, spacing, typography } from "@/styles/theme";

interface CourtScheduleManagementScreenProps {
  courtId: number;
  courtName: string;
  initialSchedules?: CourtSchedule[];
  onSave: (schedules: ScheduleState[]) => Promise<void>;
  onCancel: () => void;
}

export function CourtScheduleManagementScreen({
  courtId,
  courtName,
  initialSchedules,
  onSave,
  onCancel,
}: CourtScheduleManagementScreenProps) {
  const {
    schedules,
    errors,
    loading,
    hasChanges,
    updateSchedule,
    saveSchedules,
    discardChanges,
  } = useCourtScheduleManagement({
    courtId,
    initialSchedules,
    onSave,
  });

  const handleSave = async () => {
    const success = await saveSchedules();
    if (success) {
      Alert.alert("Éxito", "Los horarios se han guardado correctamente", [
        { text: "OK", onPress: onCancel },
      ]);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        "Descartar cambios",
        "¿Estás seguro de que deseas descartar los cambios?",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Descartar",
            style: "destructive",
            onPress: onCancel,
          },
        ],
      );
    } else {
      onCancel();
    }
  };

  return (
    <View style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <ScreenHeader title="Gestionar horarios" onBack={handleCancel} />

        {/* Court Info */}
        <View style={styles.infoContainer}>
          <Card style={styles.infoCard}>
            <Text style={styles.infoLabel}>Cancha</Text>
            <Text style={styles.infoValue}>{courtName}</Text>
            <Text style={styles.infoHelper}>
              Configure los horarios de disponibilidad para cada día de la
              semana. Los días desactivados no permitirán reservas.
            </Text>
          </Card>
        </View>

        {/* Schedules Form */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <CourtSchedulesCard
            schedules={schedules}
            errors={{ schedules: errors }}
            onUpdateSchedule={updateSchedule}
          />

          {/* Bottom spacing for buttons */}
          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          {hasChanges && (
            <View style={styles.discardButton}>
              <Button onPress={discardChanges} variant="outline">
                Descartar cambios
              </Button>
            </View>
          )}
          <View style={styles.saveButton}>
            <Button
              onPress={handleSave}
              disabled={loading || !hasChanges}
              loading={loading}
            >
              Guardar cambios
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  container: {
    flex: 1,
  },
  infoContainer: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[2],
  },
  infoCard: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  infoLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.light.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing[1],
  },
  infoValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
    marginBottom: spacing[3],
  },
  infoHelper: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  bottomSpacing: {
    height: spacing[4],
  },
  actionsContainer: {
    flexDirection: "row",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.light.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    gap: spacing[3],
  },
  discardButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
});
