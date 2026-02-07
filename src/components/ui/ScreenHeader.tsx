/**
 * ScreenHeader Component
 * Header minimalista para pantallas de detalle/flujo — estilo Instagram
 *
 * Diseño: título centrado, back button a la izquierda, acción opcional a la derecha.
 * Se usa como header secundario en pantallas que no muestran el header principal
 * (logo + profile pic).
 */

import React from "react";
import { View, Text, StyleSheet, Pressable, ViewStyle } from "react-native";
import { ArrowLeft, LucideIcon } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { getShadow } from "@/utils/shadowHelper";

interface ScreenHeaderProps {
  /** Título principal del header */
  title: string;
  /** Subtítulo opcional debajo del título */
  subtitle?: string;
  /** Callback al presionar back. Si se omite, no muestra el botón */
  onBack?: () => void;
  /** Elemento React personalizado a la derecha */
  rightAction?: React.ReactNode;
  /** Icono de Lucide para el botón derecho (alternativa simple a rightAction) */
  rightIcon?: LucideIcon;
  /** Callback del botón derecho con icono */
  onRightPress?: () => void;
  /** Estilos adicionales del contenedor */
  style?: ViewStyle;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightAction,
  rightIcon: RightIcon,
  onRightPress,
  style,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      {/* Left: Back button or spacer */}
      {onBack ? (
        <Pressable
          accessibilityLabel="Volver"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.iconButtonPressed,
          ]}
        >
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
      ) : (
        <View style={styles.iconButton} />
      )}

      {/* Center: Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right: Action or spacer */}
      {rightAction ? (
        <View style={styles.iconButton}>{rightAction}</View>
      ) : RightIcon && onRightPress ? (
        <Pressable
          accessibilityLabel="Opciones"
          accessibilityRole="button"
          onPress={onRightPress}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.iconButtonPressed,
          ]}
        >
          <RightIcon size={22} color={colors.light.text.secondary} />
        </Pressable>
      ) : (
        <View style={styles.iconButton} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    paddingHorizontal: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.light.border.light,
    ...getShadow("xs"),
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  iconButtonPressed: {
    opacity: 0.5,
    backgroundColor: colors.light.background.tertiary,
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.primary,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginTop: 1,
  },
});
