/**
 * AttachmentPickerSheet Component
 * Modal para seleccionar tipo de adjunto
 */

import React from "react";
import { View, Text, Modal, Pressable, StyleSheet } from "react-native";
import { Camera, Image, File, X } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import type { Attachment } from "../types";
import { useAttachmentPicker } from "../hooks/useAttachmentPicker";

interface AttachmentPickerSheetProps {
  visible: boolean;
  onClose: () => void;
  onPick: (attachment: Attachment) => void;
}

export function AttachmentPickerSheet({
  visible,
  onClose,
  onPick,
}: AttachmentPickerSheetProps) {
  const { pickImageFromGallery, pickImageFromCamera, pickDocument } =
    useAttachmentPicker();

  const handle = async (fn: () => Promise<Attachment | null>) => {
    const res = await fn();
    if (res) onPick(res);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Adjuntar</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <X size={20} color={colors.light.text.secondary} />
            </Pressable>
          </View>

          <Pressable
            style={styles.option}
            onPress={() => handle(pickImageFromCamera)}
          >
            <Camera size={20} color={colors.brand.primary} />
            <Text style={styles.optionText}>Tomar foto</Text>
          </Pressable>

          <Pressable
            style={[styles.option, styles.optionSpacing]}
            onPress={() => handle(pickImageFromGallery)}
          >
            <Image size={20} color={colors.brand.primary} />
            <Text style={styles.optionText}>Galería</Text>
          </Pressable>

          <Pressable
            style={[styles.option, styles.optionSpacing]}
            onPress={() => handle(pickDocument)}
          >
            <File size={20} color={colors.brand.primary} />
            <Text style={styles.optionText}>Documento</Text>
          </Pressable>

          <Pressable style={styles.cancel} onPress={onClose}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.light.background.primary,
    borderTopLeftRadius: spacing.radius.xl,
    borderTopRightRadius: spacing.radius.xl,
    padding: spacing[4],
    gap: spacing[2],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing[1],
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.lg,
    backgroundColor: colors.light.surface.secondary,
  },
  optionSpacing: {
    marginTop: spacing[1],
  },
  optionText: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.primary,
  },
  cancel: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[2],
  },
  cancelText: {
    color: colors.semantic.error.main,
    fontWeight: "700",
  },
});
