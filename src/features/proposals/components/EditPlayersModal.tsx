/**
 * EditPlayersModal
 * Modal para que el organizador pueda editar la cantidad de jugadores confirmados
 *
 * Features:
 * - Stepper con botones +/- para ajustar cantidad
 * - Validación de mínimo (1) y máximo (maxPlayers)
 * - Animaciones suaves
 * - Mensaje de advertencia cuando está lleno
 */

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ActivityIndicator,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui";

interface EditPlayersModalProps {
  /** Modal visibility */
  visible: boolean;
  /** Current confirmed players count */
  currentCount: number;
  /** Maximum players allowed */
  maxPlayers: number;
  /** Loading state */
  isLoading?: boolean;
  /** Callback when saving */
  onSave: (newCount: number) => void;
  /** Callback when closing */
  onClose: () => void;
}

export function EditPlayersModal({
  visible,
  currentCount,
  maxPlayers,
  isLoading = false,
  onSave,
  onClose,
}: EditPlayersModalProps) {
  const [count, setCount] = useState(currentCount);
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(300)).current;

  // Animate modal entrance/exit
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          friction: 8,
          tension: 65,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 300,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, overlayOpacity, slideAnim]);

  // Reset count when modal opens
  useEffect(() => {
    if (visible) {
      setCount(currentCount);
    }
  }, [visible, currentCount]);

  const handleIncrement = useCallback(() => {
    setCount((prev) => Math.min(prev + 1, maxPlayers));
  }, [maxPlayers]);

  const handleDecrement = useCallback(() => {
    setCount((prev) => Math.max(prev - 1, 1));
  }, []);

  const handleSave = useCallback(() => {
    onSave(count);
  }, [count, onSave]);

  const isFull = count >= maxPlayers;
  const hasChanged = count !== currentCount;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.content,
                { transform: [{ translateY: slideAnim }] },
              ]}
            >
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>Jugadores confirmados</Text>
                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color={colors.light.text.secondary}
                  />
                </TouchableOpacity>
              </View>

              {/* Description */}
              <Text style={styles.description}>
                Ajusta la cantidad de jugadores que han confirmado su asistencia
                al reto.
              </Text>

              {/* Stepper */}
              <View style={styles.stepperContainer}>
                <TouchableOpacity
                  style={[
                    styles.stepperButton,
                    count <= 1 && styles.stepperButtonDisabled,
                  ]}
                  onPress={handleDecrement}
                  disabled={count <= 1}
                >
                  <Ionicons
                    name="remove"
                    size={28}
                    color={
                      count <= 1
                        ? colors.light.text.disabled
                        : colors.brand.primary
                    }
                  />
                </TouchableOpacity>

                <View style={styles.countDisplay}>
                  <Text style={styles.countText}>{count}</Text>
                  <Text style={styles.maxText}>de {maxPlayers}</Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.stepperButton,
                    count >= maxPlayers && styles.stepperButtonDisabled,
                  ]}
                  onPress={handleIncrement}
                  disabled={count >= maxPlayers}
                >
                  <Ionicons
                    name="add"
                    size={28}
                    color={
                      count >= maxPlayers
                        ? colors.light.text.disabled
                        : colors.brand.primary
                    }
                  />
                </TouchableOpacity>
              </View>

              {/* Progress indicator */}
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${(count / maxPlayers) * 100}%`,
                        backgroundColor: isFull
                          ? colors.semantic.warning.dark
                          : colors.brand.primary,
                      },
                    ]}
                  />
                </View>
              </View>

              {/* Warning message when full */}
              {isFull && (
                <View style={styles.warningContainer}>
                  <Ionicons
                    name="information-circle"
                    size={20}
                    color={colors.semantic.warning.dark}
                  />
                  <Text style={styles.warningText}>
                    Al guardar con el cupo completo, el reto cambiará a estado
                    &quot;LLENO&quot; y podrás confirmarlo.
                  </Text>
                </View>
              )}

              {/* Actions */}
              <View style={styles.actions}>
                <View style={styles.actionButton}>
                  <Button variant="outline" onPress={onClose}>
                    Cancelar
                  </Button>
                </View>
                <View style={styles.actionButton}>
                  <Button
                    onPress={handleSave}
                    disabled={!hasChanged || isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="***REMOVED***ffffff" />
                    ) : (
                      "Guardar"
                    )}
                  </Button>
                </View>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  content: {
    backgroundColor: colors.light.background.primary,
    borderTopLeftRadius: spacing.radius.xl,
    borderTopRightRadius: spacing.radius.xl,
    padding: spacing[6],
    paddingBottom: spacing[8],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginBottom: spacing[6],
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  stepperButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.brand.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    backgroundColor: colors.light.background.secondary,
  },
  countDisplay: {
    alignItems: "center",
    minWidth: 80,
  },
  countText: {
    ...typography.variants.h1,
    color: colors.light.text.primary,
    fontWeight: "700",
  },
  maxText: {
    ...typography.variants.bodySmall,
    color: colors.light.text.tertiary,
  },
  progressContainer: {
    marginBottom: spacing[4],
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.light.background.secondary,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  warningContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
    padding: spacing[3],
    backgroundColor: colors.semantic.warning.bg,
    borderRadius: spacing.radius.md,
    marginBottom: spacing[4],
  },
  warningText: {
    ...typography.variants.bodySmall,
    color: colors.semantic.warning.dark,
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: spacing[3],
    marginTop: spacing[2],
  },
  actionButton: {
    flex: 1,
  },
});
