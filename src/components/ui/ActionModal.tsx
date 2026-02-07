/**
 * ActionModal Component
 * Modal reutilizable con diseño minimalista y moderno
 * Soporta variantes: success, error, warning, info, confirm
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  HelpCircle,
} from "lucide-react-native";
import { Button } from "./Button";
import { colors, spacing, typography, shadows } from "@/styles/theme";

// ─── Types ───────────────────────────────────────────────────
type ModalVariant = "success" | "error" | "warning" | "info" | "confirm";

interface ActionModalProps {
  visible: boolean;
  onClose: () => void;
  variant?: ModalVariant;
  title: string;
  message?: string;
  /** Primary button text (default: "Aceptar") */
  primaryLabel?: string;
  onPrimary?: () => void;
  /** Secondary button text – only shown when provided */
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Custom icon element (overrides variant icon) */
  iconElement?: React.ReactNode;
  /** Show loading spinner on primary button */
  loading?: boolean;
  /** Children rendered between message and buttons */
  children?: React.ReactNode;
}

// ─── Variant Config ──────────────────────────────────────────
const variantConfig: Record<
  ModalVariant,
  { icon: React.ReactNode; accentColor: string; bgColor: string }
> = {
  success: {
    icon: <CheckCircle2 size={40} color={colors.semantic.success.dark} />,
    accentColor: colors.semantic.success.dark,
    bgColor: colors.semantic.success.bg,
  },
  error: {
    icon: <XCircle size={40} color={colors.semantic.error.dark} />,
    accentColor: colors.semantic.error.dark,
    bgColor: colors.semantic.error.bg,
  },
  warning: {
    icon: <AlertTriangle size={40} color={colors.semantic.warning.dark} />,
    accentColor: colors.semantic.warning.dark,
    bgColor: colors.semantic.warning.bg,
  },
  info: {
    icon: <Info size={40} color={colors.semantic.info.dark} />,
    accentColor: colors.semantic.info.dark,
    bgColor: colors.semantic.info.bg,
  },
  confirm: {
    icon: <HelpCircle size={40} color={colors.brand.primary} />,
    accentColor: colors.brand.primary,
    bgColor: colors.brand.primaryLight + "20",
  },
};

// ─── Component ───────────────────────────────────────────────
export function ActionModal({
  visible,
  onClose,
  variant = "success",
  title,
  message,
  primaryLabel = "Aceptar",
  onPrimary,
  secondaryLabel,
  onSecondary,
  iconElement,
  loading = false,
  children,
}: ActionModalProps) {
  const config = variantConfig[variant];
  const handlePrimary = onPrimary ?? onClose;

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
          {/* Accent strip */}
          <View
            style={[styles.accentStrip, { backgroundColor: config.accentColor }]}
          />

          {/* Icon */}
          <View
            style={[styles.iconCircle, { backgroundColor: config.bgColor }]}
          >
            {iconElement ?? config.icon}
          </View>

          {/* Content */}
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}

          {/* Custom children */}
          {children}

          {/* Buttons */}
          <View style={styles.buttonRow}>
            {secondaryLabel && (
              <View style={styles.buttonFlex}>
                <Button
                  variant="outline"
                  onPress={onSecondary ?? onClose}
                  disabled={loading}
                >
                  {secondaryLabel}
                </Button>
              </View>
            )}
            <View style={styles.buttonFlex}>
              <Button onPress={handlePrimary} disabled={loading}>
                {loading ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.light.text.onPrimary}
                  />
                ) : (
                  primaryLabel
                )}
              </Button>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Styles ──────────────────────────────────────────────────
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.light.surface.overlay,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing[5],
  },
  container: {
    backgroundColor: colors.light.surface.primary,
    borderRadius: spacing.radius.xl,
    width: "100%",
    maxWidth: 340,
    overflow: "hidden",
    ...shadows.lg,
  },
  accentStrip: {
    height: 4,
    width: "100%",
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: spacing[6],
    marginBottom: spacing[4],
  },
  title: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    textAlign: "center",
    marginHorizontal: spacing[6],
    marginBottom: spacing[2],
  },
  message: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginHorizontal: spacing[6],
    marginBottom: spacing[4],
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing[3],
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[6],
    paddingTop: spacing[2],
  },
  buttonFlex: {
    flex: 1,
  },
});
