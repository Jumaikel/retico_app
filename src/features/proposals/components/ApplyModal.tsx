/**
 * ApplyModal Component
 * Modal para postularse a un reto
 *
 * Muestra:
 * - Resumen del reto (cancha, fecha/hora, cupos)
 * - Campo para cantidad de jugadores (stepper + input)
 * - Validación contra cupos disponibles
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import type { ChallengeDetailVM } from "../shared/types";

interface ApplyModalProps {
  visible: boolean;
  challenge: ChallengeDetailVM | null;
  onClose: () => void;
  onConfirm: (playersCount: number) => Promise<void>;
  isLoading?: boolean;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  return date.toLocaleDateString("es-CR", options);
}

function formatTime(time: string): string {
  return time.substring(0, 5);
}

export function ApplyModal({
  visible,
  challenge,
  onClose,
  onConfirm,
  isLoading = false,
}: ApplyModalProps) {
  const [playersCount, setPlayersCount] = useState(1);
  const [inputValue, setInputValue] = useState("1");

  const availableSpots = challenge?.playersNeeded || 0;
  const isValid = playersCount >= 1 && playersCount <= availableSpots;

  const handleIncrement = useCallback(() => {
    if (playersCount < availableSpots) {
      const newValue = playersCount + 1;
      setPlayersCount(newValue);
      setInputValue(String(newValue));
    }
  }, [playersCount, availableSpots]);

  const handleDecrement = useCallback(() => {
    if (playersCount > 1) {
      const newValue = playersCount - 1;
      setPlayersCount(newValue);
      setInputValue(String(newValue));
    }
  }, [playersCount]);

  const handleInputChange = useCallback(
    (text: string) => {
      setInputValue(text);
      const num = parseInt(text, 10);
      if (!isNaN(num) && num >= 1 && num <= availableSpots) {
        setPlayersCount(num);
      }
    },
    [availableSpots],
  );

  const handleInputBlur = useCallback(() => {
    const num = parseInt(inputValue, 10);
    if (isNaN(num) || num < 1) {
      setPlayersCount(1);
      setInputValue("1");
    } else if (num > availableSpots) {
      setPlayersCount(availableSpots);
      setInputValue(String(availableSpots));
    }
  }, [inputValue, availableSpots]);

  const handleConfirm = useCallback(async () => {
    if (isValid && !isLoading) {
      await onConfirm(playersCount);
    }
  }, [isValid, isLoading, onConfirm, playersCount]);

  const handleClose = useCallback(() => {
    setPlayersCount(1);
    setInputValue("1");
    onClose();
  }, [onClose]);

  if (!challenge) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />

        <View style={styles.modalContainer}>
          <Card style={styles.modal}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Postularse al reto</Text>
              <TouchableOpacity
                onPress={handleClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={colors.light.text.secondary}
                />
              </TouchableOpacity>
            </View>

            {/* Challenge Summary */}
            <View style={styles.summary}>
              {/* Court */}
              <View style={styles.summaryRow}>
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.brand.primary}
                />
                <View style={styles.summaryContent}>
                  <Text style={styles.summaryLabel}>Cancha</Text>
                  <Text style={styles.summaryValue}>
                    {challenge.location.courtName}
                  </Text>
                </View>
              </View>

              {/* Date/Time */}
              <View style={styles.summaryRow}>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={colors.brand.primary}
                />
                <View style={styles.summaryContent}>
                  <Text style={styles.summaryLabel}>Fecha y hora</Text>
                  <Text style={styles.summaryValue}>
                    {formatDate(challenge.date)}
                  </Text>
                  <Text style={styles.summarySubvalue}>
                    {formatTime(challenge.startTime)} -{" "}
                    {formatTime(challenge.endTime)}
                  </Text>
                </View>
              </View>

              {/* Spots */}
              <View style={styles.summaryRow}>
                <Ionicons
                  name="people-outline"
                  size={20}
                  color={colors.brand.primary}
                />
                <View style={styles.summaryContent}>
                  <Text style={styles.summaryLabel}>Cupos disponibles</Text>
                  <Text style={styles.summaryValue}>
                    {availableSpots} de {challenge.maxPlayers} jugadores
                  </Text>
                </View>
              </View>
            </View>

            {/* Players Count Input */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>
                ¿Cuántos jugadores llevarás? *
              </Text>
              <Text style={styles.inputHelper}>
                Debes llevar al menos 1 jugador (tú incluido)
              </Text>

              <View style={styles.stepperContainer}>
                {/* Decrement Button */}
                <TouchableOpacity
                  style={[
                    styles.stepperButton,
                    playersCount <= 1 && styles.stepperButtonDisabled,
                  ]}
                  onPress={handleDecrement}
                  disabled={playersCount <= 1}
                >
                  <Ionicons
                    name="remove"
                    size={24}
                    color={
                      playersCount <= 1
                        ? colors.light.text.tertiary
                        : colors.brand.primary
                    }
                  />
                </TouchableOpacity>

                {/* Input */}
                <TextInput
                  style={[
                    styles.stepperInput,
                    !isValid && styles.stepperInputError,
                  ]}
                  value={inputValue}
                  onChangeText={handleInputChange}
                  onBlur={handleInputBlur}
                  keyboardType="number-pad"
                  maxLength={2}
                  selectTextOnFocus
                />

                {/* Increment Button */}
                <TouchableOpacity
                  style={[
                    styles.stepperButton,
                    playersCount >= availableSpots &&
                      styles.stepperButtonDisabled,
                  ]}
                  onPress={handleIncrement}
                  disabled={playersCount >= availableSpots}
                >
                  <Ionicons
                    name="add"
                    size={24}
                    color={
                      playersCount >= availableSpots
                        ? colors.light.text.tertiary
                        : colors.brand.primary
                    }
                  />
                </TouchableOpacity>
              </View>

              {!isValid && (
                <Text style={styles.errorText}>
                  Debe ser entre 1 y {availableSpots} jugador
                  {availableSpots !== 1 ? "es" : ""}
                </Text>
              )}
            </View>

            {/* Recordatorio importante */}
            <View style={styles.reminderBox}>
              <Ionicons
                name="information-circle"
                size={20}
                color={colors.brand.primary}
              />
              <Text style={styles.reminderText}>
                Recuerda decirle al coordinador cuántos jugadores traes y
                coordinar los detalles del encuentro.
              </Text>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <View style={styles.actionButton}>
                <Button variant="outline" onPress={handleClose}>
                  Cancelar
                </Button>
              </View>
              <View style={styles.actionButton}>
                <Button
                  variant="primary"
                  onPress={handleConfirm}
                  disabled={!isValid || isLoading}
                  loading={isLoading}
                >
                  Confirmar postulación
                </Button>
              </View>
            </View>
          </Card>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    maxHeight: "90%",
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: spacing[5],
    ...shadows.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[4],
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  summary: {
    backgroundColor: colors.light.background.secondary,
    borderRadius: 12,
    padding: spacing[4],
    marginBottom: spacing[4],
    gap: spacing[3],
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  summaryContent: {
    flex: 1,
  },
  summaryLabel: {
    ...typography.variants.labelSmall,
    color: colors.light.text.tertiary,
    marginBottom: 2,
  },
  summaryValue: {
    ...typography.variants.body,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  summarySubvalue: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  inputSection: {
    marginBottom: spacing[4],
  },
  inputLabel: {
    ...typography.variants.body,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  inputHelper: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    marginBottom: spacing[3],
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[3],
  },
  stepperButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.brand.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  stepperButtonDisabled: {
    backgroundColor: colors.light.background.tertiary,
    borderColor: colors.light.border.light,
  },
  stepperInput: {
    width: 80,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.brand.primary,
    textAlign: "center",
    ...typography.variants.h2,
    color: colors.light.text.primary,
    backgroundColor: colors.light.surface.primary,
  },
  stepperInputError: {
    borderColor: colors.semantic.error.main,
  },
  errorText: {
    ...typography.variants.labelSmall,
    color: colors.semantic.error.main,
    textAlign: "center",
    marginTop: spacing[2],
  },
  reminderBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.brand.primaryLight,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: spacing[2],
    marginBottom: spacing[4],
    gap: spacing[2],
    borderLeftWidth: 3,
    borderLeftColor: colors.brand.primary,
  },
  reminderText: {
    ...typography.variants.bodySmall,
    color: colors.brand.primaryDark,
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: spacing[3],
  },
  actionButton: {
    flex: 1,
  },
});
