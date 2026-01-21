/**
 * CreateProposalScreen
 * Pantalla para crear una nueva propuesta
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCreateProposal } from "../hooks/useCreateProposal";
import { SuccessModal } from "../components";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { SkillLevel } from "../data/proposals.mock";
import { mockCourts } from "../data/proposals.mock";

const skillLevels: { value: SkillLevel; label: string }[] = [
  { value: "beginner", label: "Principiante" },
  { value: "intermediate", label: "Intermedio" },
  { value: "advanced", label: "Avanzado" },
  { value: "expert", label: "Experto" },
];

const formats = ["Singles", "Dobles", "2v2", "3v3", "5v5"];

export function CreateProposalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const {
    form,
    sports,
    isSubmitting,
    error,
    isValid,
    updateField,
    submitProposal,
    resetForm,
  } = useCreateProposal();

  const handleSubmit = useCallback(async () => {
    const success = await submitProposal();
    if (success) {
      setShowSuccessModal(true);
    }
  }, [submitProposal]);

  const handleSuccessClose = useCallback(() => {
    setShowSuccessModal(false);
    resetForm();
    router.back();
  }, [resetForm, router]);

  const handleSelectCourt = useCallback(
    (court: (typeof mockCourts)[0]) => {
      updateField("courtId", court.id);
      updateField("courtName", court.name);
      updateField("courtAddress", court.address);
    },
    [updateField]
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: "Nueva Propuesta",
          headerBackTitle: "Cancelar",
          headerStyle: {
            backgroundColor: colors.light.background.primary,
          },
          headerTintColor: colors.light.text.primary,
        }}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Sport Selection */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Deporte</Text>
            <View style={styles.chipsContainer}>
              {sports.map((sport) => (
                <TouchableOpacity
                  key={sport.id}
                  style={[
                    styles.chip,
                    form.sportId === sport.id && styles.chipSelected,
                  ]}
                  onPress={() => updateField("sportId", sport.id)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      form.sportId === sport.id && styles.chipTextSelected,
                    ]}
                  >
                    {sport.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Date & Time */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Fecha y Hora</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Fecha</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={form.date}
                onChangeText={(value) => updateField("date", value)}
                placeholderTextColor={colors.light.text.tertiary}
              />
            </View>

            <View style={styles.timeRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Inicio</Text>
                <TextInput
                  style={styles.input}
                  placeholder="HH:mm"
                  value={form.startTime}
                  onChangeText={(value) => updateField("startTime", value)}
                  placeholderTextColor={colors.light.text.tertiary}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Fin</Text>
                <TextInput
                  style={styles.input}
                  placeholder="HH:mm"
                  value={form.endTime}
                  onChangeText={(value) => updateField("endTime", value)}
                  placeholderTextColor={colors.light.text.tertiary}
                />
              </View>
            </View>
          </Card>

          {/* Location */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Ubicación</Text>
            <View style={styles.courtsList}>
              {mockCourts.map((court) => (
                <TouchableOpacity
                  key={court.id}
                  style={[
                    styles.courtOption,
                    form.courtId === court.id && styles.courtOptionSelected,
                  ]}
                  onPress={() => handleSelectCourt(court)}
                  activeOpacity={0.7}
                >
                  <View style={styles.courtInfo}>
                    <Text style={styles.courtName}>{court.name}</Text>
                    <Text style={styles.courtAddress}>{court.address}</Text>
                  </View>
                  {form.courtId === court.id && (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={colors.brand.primary}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Format */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Formato</Text>
            <View style={styles.chipsContainer}>
              {formats.map((format) => (
                <TouchableOpacity
                  key={format}
                  style={[
                    styles.chip,
                    form.format === format && styles.chipSelected,
                  ]}
                  onPress={() => updateField("format", format)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      form.format === format && styles.chipTextSelected,
                    ]}
                  >
                    {format}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Players Needed */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Jugadores necesarios</Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() =>
                  updateField("playersNeeded", Math.max(1, form.playersNeeded - 1))
                }
              >
                <Ionicons name="remove" size={24} color={colors.brand.primary} />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{form.playersNeeded}</Text>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() =>
                  updateField("playersNeeded", form.playersNeeded + 1)
                }
              >
                <Ionicons name="add" size={24} color={colors.brand.primary} />
              </TouchableOpacity>
            </View>
          </Card>

          {/* Skill Level */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Nivel de juego</Text>
            <View style={styles.chipsContainer}>
              {skillLevels.map((level) => (
                <TouchableOpacity
                  key={level.value}
                  style={[
                    styles.chip,
                    form.skillLevel === level.value && styles.chipSelected,
                  ]}
                  onPress={() => updateField("skillLevel", level.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      form.skillLevel === level.value && styles.chipTextSelected,
                    ]}
                  >
                    {level.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Description */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Descripción (opcional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Añade detalles sobre el partido..."
              value={form.description}
              onChangeText={(value) => updateField("description", value)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              placeholderTextColor={colors.light.text.tertiary}
            />
          </Card>

          {/* Error Message */}
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons
                name="alert-circle"
                size={20}
                color={colors.semantic.error.dark}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </ScrollView>

        {/* Fixed CTA Button */}
        <View
          style={[
            styles.ctaContainer,
            { paddingBottom: insets.bottom + spacing[4] },
          ]}
        >
          <Button
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={!isValid}
          >
            Crear Propuesta
          </Button>
        </View>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      <SuccessModal
        visible={showSuccessModal}
        title="¡Propuesta creada!"
        message="Tu propuesta ha sido publicada. Los jugadores interesados podrán postularse."
        buttonText="Perfecto"
        onClose={handleSuccessClose}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.screen.horizontal,
    paddingTop: spacing[4],
  },
  card: {
    padding: spacing.card.padding,
    marginBottom: spacing[3],
  },
  cardTitle: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
    marginBottom: spacing[3],
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  chip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: colors.light.background.tertiary,
    borderRadius: spacing.radius.full,
    borderWidth: 1,
    borderColor: "transparent",
  },
  chipSelected: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  chipText: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
  },
  chipTextSelected: {
    color: "***REMOVED***ffffff",
    fontWeight: "600",
  },
  inputGroup: {
    marginBottom: spacing[3],
  },
  inputLabel: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    marginBottom: spacing[1],
  },
  input: {
    backgroundColor: colors.light.background.tertiary,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2.5],
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  textArea: {
    minHeight: 100,
    paddingTop: spacing[2.5],
  },
  timeRow: {
    flexDirection: "row",
    gap: spacing[3],
  },
  courtsList: {
    gap: spacing[2],
  },
  courtOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing[3],
    backgroundColor: colors.light.background.tertiary,
    borderRadius: spacing.radius.md,
    borderWidth: 2,
    borderColor: "transparent",
  },
  courtOptionSelected: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.light.background.primary,
  },
  courtInfo: {
    flex: 1,
  },
  courtName: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "500",
    marginBottom: spacing[0.5],
  },
  courtAddress: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  counterContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[4],
  },
  counterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.light.background.tertiary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  counterValue: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    minWidth: 48,
    textAlign: "center",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    padding: spacing[3],
    backgroundColor: colors.semantic.error.bg,
    borderRadius: spacing.radius.md,
    marginBottom: spacing[3],
  },
  errorText: {
    ...typography.variants.bodySmall,
    color: colors.semantic.error.dark,
    flex: 1,
  },
  ctaContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing.screen.horizontal,
    paddingTop: spacing[4],
    ...shadows.lg,
  },
});
