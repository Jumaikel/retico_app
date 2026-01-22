/**
 * SuccessModal Component
 * Modal de éxito para confirmación de acciones
 */

import React from "react";
import { View, Text, StyleSheet, Modal, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { colors, spacing, typography, shadows } from "@/styles/theme";

interface SuccessModalProps {
  visible: boolean;
  title: string;
  message: string;
  buttonText?: string;
  onClose: () => void;
}

export function SuccessModal({
  visible,
  title,
  message,
  buttonText = "Aceptar",
  onClose,
}: SuccessModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={styles.container}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons
              name="checkmark-circle"
              size={64}
              color={colors.semantic.success.dark}
            />
          </View>

          {/* Content */}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {/* Button */}
          <View style={styles.buttonContainer}>
            <Button onPress={onClose}>{buttonText}</Button>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.screen.horizontal,
  },
  container: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.lg,
    padding: spacing[6],
    alignItems: "center",
    width: "100%",
    maxWidth: 320,
    ...shadows.lg,
  },
  iconContainer: {
    marginBottom: spacing[4],
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    textAlign: "center",
    marginBottom: spacing[2],
  },
  message: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[5],
  },
  buttonContainer: {
    width: "100%",
  },
});
