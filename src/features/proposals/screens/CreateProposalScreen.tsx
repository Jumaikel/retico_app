/**
 * CreateProposalScreen
 * Pantalla para crear una nueva propuesta
 *
 * Actualizado para usar useCreateProposalMutation
 * - Eliminado skillLevel y format que no existen en la BD
 * - Agregado expiresAt para fecha de expiración
 * - description se mapea a rto_mensaje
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
import { useCreateProposalMutation } from "../hooks/useCreateProposalMutation";
import { SuccessModal } from "../components";
import { Card, Button, Chip, FixedBottomAction } from "@/components/ui";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export function CreateProposalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const currentUserId = useAuthStore((state) => state.user?.id);

  const {
    form,
    sports,
    courts,
    validationErrors,
    isSubmitting,
    error,
    isValid,
    updateField,
    submit,
    resetForm,
  } = useCreateProposalMutation({
    currentUserId,
  });

  const handleSubmit = useCallback(async () => {
    const result = await submit();
    if (result) {
      setShowSuccessModal(true);
    }
  }, [submit]);

  const handleSuccessClose = useCallback(() => {
    setShowSuccessModal(false);
    resetForm();
    router.back();
  }, [resetForm, router]);

  const selectedCourt = courts.find((c) => c.id === form.courtId);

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
                <Chip
                  key={sport.id}
                  label={sport.name}
                  selected={form.sportId === sport.id}
                  onPress={() => updateField("sportId", sport.id)}
                />
              ))}
            </View>
            {validationErrors.sportId && (
              <Text style={styles.fieldError}>{validationErrors.sportId}</Text>
            )}
          </Card>

          {/* Date & Time */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Fecha y Hora</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Fecha del partido</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={form.date}
                onChangeText={(value) => updateField("date", value)}
                placeholderTextColor={colors.light.text.tertiary}
              />
              {validationErrors.date && (
                <Text style={styles.fieldError}>{validationErrors.date}</Text>
              )}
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
                {validationErrors.startTime && (
                  <Text style={styles.fieldError}>
                    {validationErrors.startTime}
                  </Text>
                )}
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
                {validationErrors.endTime && (
                  <Text style={styles.fieldError}>
                    {validationErrors.endTime}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Fecha límite para postulaciones (opcional)
              </Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD HH:mm"
                value={form.expiresAt || ""}
                onChangeText={(value) => updateField("expiresAt", value)}
                placeholderTextColor={colors.light.text.tertiary}
              />
              <Text style={styles.helperText}>
                Si no se indica, expirará 24h antes del partido
              </Text>
            </View>
          </Card>

          {/* Location */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Ubicación</Text>
            <View style={styles.courtsList}>
              {courts.map((court) => (
                <TouchableOpacity
                  key={court.id}
                  style={[
                    styles.courtOption,
                    form.courtId === court.id && styles.courtOptionSelected,
                  ]}
                  onPress={() => updateField("courtId", court.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.courtInfo}>
                    <Text style={styles.courtName}>{court.name}</Text>
                    <Text style={styles.courtAddress}>{court.address}</Text>
                    <Text style={styles.courtPrice}>
                      ₡{court.pricePerHour?.toLocaleString() ?? 0}/hora
                    </Text>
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
            {validationErrors.courtId && (
              <Text style={styles.fieldError}>{validationErrors.courtId}</Text>
            )}
          </Card>

          {/* Players Needed */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Jugadores necesarios</Text>
            <Text style={styles.helperText}>
              Incluye a todos los jugadores que necesitas (incluyéndote a ti)
            </Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() =>
                  updateField("maxPlayers", Math.max(2, form.maxPlayers - 1))
                }
              >
                <Ionicons
                  name="remove"
                  size={24}
                  color={colors.brand.primary}
                />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{form.maxPlayers}</Text>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => updateField("maxPlayers", form.maxPlayers + 1)}
              >
                <Ionicons name="add" size={24} color={colors.brand.primary} />
              </TouchableOpacity>
            </View>
            {validationErrors.maxPlayers && (
              <Text style={styles.fieldError}>
                {validationErrors.maxPlayers}
              </Text>
            )}
          </Card>

          {/* Price Per Hour */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Precio por hora (₡)</Text>
            <TextInput
              style={styles.input}
              placeholder={`${selectedCourt?.pricePerHour ?? 0}`}
              value={form.pricePerHour?.toString() || ""}
              onChangeText={(value) => {
                const numValue = parseInt(value, 10);
                updateField("pricePerHour", isNaN(numValue) ? 0 : numValue);
              }}
              keyboardType="numeric"
              placeholderTextColor={colors.light.text.tertiary}
            />
            {validationErrors.pricePerHour && (
              <Text style={styles.fieldError}>
                {validationErrors.pricePerHour}
              </Text>
            )}
          </Card>

          {/* Description (maps to rto_mensaje) */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Mensaje (opcional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Añade detalles sobre el partido..."
              value={form.description || ""}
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

        <FixedBottomAction>
          <Button
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={!isValid}
          >
            Crear Propuesta
          </Button>
        </FixedBottomAction>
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
  courtPrice: {
    ...typography.variants.labelSmall,
    color: colors.brand.primary,
    marginTop: spacing[1],
  },
  counterContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[4],
    marginTop: spacing[2],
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
  helperText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.tertiary,
    marginTop: spacing[1],
  },
  fieldError: {
    ...typography.variants.labelSmall,
    color: colors.semantic.error.dark,
    marginTop: spacing[1],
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
});
