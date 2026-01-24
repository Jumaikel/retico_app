/**
 * ProfilePhoto Styles
 * Estilos para el componente de foto de perfil
 */

import { StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

export const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing[3],
  },

  // Avatar
  avatarWrapper: {
    position: "relative",
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.light.background.secondary,
    borderWidth: 3,
    borderColor: colors.light.border.light,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.brand.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.light.border.light,
  },
  avatarPlaceholderPlayer: {
    backgroundColor: colors.brand.primary,
  },
  avatarPlaceholderAdmin: {
    backgroundColor: "***REMOVED***f97316", // Naranja admin
  },
  avatarInitials: {
    fontSize: typography.fontSize["3xl"],
    fontWeight: "700",
    color: colors.light.text.onPrimary,
  },

  // Camera button
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.brand.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.light.surface.primary,
  },
  cameraButtonAdmin: {
    backgroundColor: "***REMOVED***f97316",
  },

  // Progress overlay
  progressOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 60,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  progressText: {
    ...typography.variants.caption,
    color: colors.light.text.onPrimary,
    marginTop: spacing[1],
    fontWeight: "600",
  },

  // Actions
  actionsContainer: {
    flexDirection: "row",
    gap: spacing[3],
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: spacing.radius.md,
    backgroundColor: colors.light.background.tertiary,
  },
  actionButtonPrimary: {
    backgroundColor: colors.brand.primaryLight,
  },
  actionButtonDanger: {
    backgroundColor: colors.semantic.error.bg,
  },
  actionButtonText: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  actionButtonTextPrimary: {
    color: colors.brand.primary,
  },
  actionButtonTextDanger: {
    color: colors.semantic.error.main,
  },

  // Status message
  statusMessage: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  statusMessageSuccess: {
    color: colors.semantic.success.main,
  },
  statusMessageError: {
    color: colors.semantic.error.main,
  },
});
