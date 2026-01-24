/**
 * Contact Form Styles
 * Estilos para el formulario de contacto reutilizable
 */

import { StyleSheet } from "react-native";
import { colors, spacing, typography } from "@/styles/theme";

export const styles = StyleSheet.create({
  container: {
    gap: spacing[4],
  },

  // Form fields
  fieldContainer: {
    gap: spacing[2],
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  input: {
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...typography.variants.body,
    color: colors.light.text.primary,
    minHeight: 48,
  },
  inputError: {
    borderColor: colors.semantic.error.main,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  errorText: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
  },
  charCount: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    textAlign: "right",
  },

  // Category picker
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
  },
  categoryChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing.radius.full,
    backgroundColor: colors.light.background.tertiary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  categoryChipSelected: {
    backgroundColor: colors.brand.primaryLight,
    borderColor: colors.brand.primary,
  },
  categoryChipText: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  categoryChipTextSelected: {
    color: colors.brand.primary,
  },

  // Buttons
  buttonsContainer: {
    flexDirection: "row",
    gap: spacing[3],
    marginTop: spacing[2],
  },
  submitButton: {
    flex: 2,
    backgroundColor: colors.brand.primary,
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.md,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing[2],
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    ...typography.variants.label,
    color: colors.light.text.onPrimary,
    fontWeight: "600",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: colors.light.background.tertiary,
    paddingVertical: spacing[3],
    borderRadius: spacing.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    ...typography.variants.label,
    color: colors.light.text.secondary,
    fontWeight: "600",
  },

  // Success message
  successContainer: {
    backgroundColor: colors.semantic.success.bg,
    padding: spacing[4],
    borderRadius: spacing.radius.md,
    alignItems: "center",
    gap: spacing[2],
  },
  successText: {
    ...typography.variants.body,
    color: colors.semantic.success.main,
    fontWeight: "600",
    textAlign: "center",
  },
  successSubtext: {
    ...typography.variants.caption,
    color: colors.light.text.secondary,
    textAlign: "center",
  },

  // Error message
  errorContainer: {
    backgroundColor: colors.semantic.error.bg,
    padding: spacing[3],
    borderRadius: spacing.radius.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  errorMessage: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
    flex: 1,
  },
});
