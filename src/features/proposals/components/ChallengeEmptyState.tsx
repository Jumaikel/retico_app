/**
 * ChallengeEmptyState Component
 * Estado vacío para el feed de retos
 *
 * Variantes:
 * - Sin filtros: Mensaje general para crear reto
 * - Con filtros: Mensaje para ajustar filtros
 * - Sin favoritas: Mensaje específico para ir a agregar favoritas
 * - Sin retos cerca: Mensaje para aumentar radio de búsqueda
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { colors, spacing, typography } from "@/styles/theme";

export type EmptyStateVariant =
  | "default"
  | "no_results"
  | "no_favorites"
  | "no_nearby"
  | "my_challenges"
  | "applied";

interface ChallengeEmptyStateProps {
  /** Tipo de empty state a mostrar */
  variant?: EmptyStateVariant;
  /** Si hay filtros activos (deprecated, usar variant) */
  hasFilters?: boolean;
  /** Callback para crear reto */
  onCreatePress?: () => void;
  /** Callback para limpiar filtros */
  onResetFilters?: () => void;
  /** Callback para ir a agregar favoritas */
  onAddFavorites?: () => void;
  /** Callback para aumentar radio de búsqueda */
  onIncreaseRadius?: () => void;
  /** Mensaje personalizado */
  customMessage?: string;
  /** Título personalizado */
  customTitle?: string;
}

export function ChallengeEmptyState({
  variant = "default",
  hasFilters = false,
  onCreatePress,
  onResetFilters,
  onAddFavorites,
  onIncreaseRadius,
  customMessage,
  customTitle,
}: ChallengeEmptyStateProps) {
  // Configuración por variante
  const getConfig = () => {
    switch (variant) {
      case "no_favorites":
        return {
          icon: "heart-outline" as const,
          title: customTitle || "Sin canchas favoritas",
          message:
            customMessage ||
            "No tienes canchas favoritas configuradas. Agrega canchas a tus favoritos para filtrar retos en esas ubicaciones.",
          buttonText: "Agregar favoritas",
          buttonAction: onAddFavorites,
          buttonVariant: "primary" as const,
        };

      case "no_nearby":
        return {
          icon: "location-outline" as const,
          title: customTitle || "Sin retos cerca",
          message:
            customMessage ||
            "No hay retos disponibles en tu área actual. Intenta aumentar el radio de búsqueda para ver más opciones.",
          buttonText: "Aumentar radio",
          buttonAction: onIncreaseRadius,
          buttonVariant: "outline" as const,
        };

      case "no_results":
        return {
          icon: "search-outline" as const,
          title: customTitle || "No hay resultados",
          message:
            customMessage ||
            "No se encontraron retos con los filtros seleccionados. Intenta modificar los filtros o buscar en otra zona.",
          buttonText: "Limpiar filtros",
          buttonAction: onResetFilters,
          buttonVariant: "outline" as const,
        };

      case "my_challenges":
        return {
          icon: "trophy-outline" as const,
          title: customTitle || "Sin retos propios",
          message:
            customMessage ||
            "No tienes retos activos. ¡Crea una reserva con \"Necesita rival\" para encontrar oponentes!",
          buttonText: "Crear un reto",
          buttonAction: onCreatePress,
          buttonVariant: "primary" as const,
        };

      case "applied":
        return {
          icon: "hand-left-outline" as const,
          title: customTitle || "Sin postulaciones",
          message:
            customMessage ||
            "No te has postulado a ningún reto aún. Explora los retos disponibles y únete a uno.",
          buttonText: "Ver retos",
          buttonAction: undefined, // No action, user should change tab
          buttonVariant: "outline" as const,
        };

      default:
        // hasFilters legacy support
        if (hasFilters) {
          return {
            icon: "search-outline" as const,
            title: customTitle || "No hay resultados",
            message:
              customMessage ||
              "No se encontraron retos con los filtros seleccionados.",
            buttonText: "Limpiar filtros",
            buttonAction: onResetFilters,
            buttonVariant: "outline" as const,
          };
        }
        return {
          icon: "people-outline" as const,
          title: customTitle || "Sin retos",
          message:
            customMessage ||
            "No hay retos activos en este momento. Crea una reserva con \"Necesita rival\" para publicar un reto.",
          buttonText: "Crear un reto",
          buttonAction: onCreatePress,
          buttonVariant: "primary" as const,
        };
    }
  };

  const config = getConfig();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons
          name={config.icon}
          size={64}
          color={colors.light.text.tertiary}
        />
      </View>
      <Text style={styles.title}>{config.title}</Text>
      <Text style={styles.message}>{config.message}</Text>
      {config.buttonAction && (
        <View style={styles.buttonContainer}>
          <Button variant={config.buttonVariant} onPress={config.buttonAction}>
            {config.buttonText}
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing[6],
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.light.background.tertiary,
    justifyContent: "center",
    alignItems: "center",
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
    marginBottom: spacing[4],
    maxWidth: 300,
  },
  button: {
    minWidth: 200,
  },
  buttonContainer: {
    minWidth: 200,
  },
});
