/**
 * ChallengeEmptyState Component
 * Estado vacío para el feed de retos
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { colors, spacing, typography } from "@/styles/theme";

interface ChallengeEmptyStateProps {
  hasFilters?: boolean;
  onCreatePress?: () => void;
  onResetFilters?: () => void;
  customMessage?: string;
}

export function ChallengeEmptyState({
  hasFilters = false,
  onCreatePress,
  onResetFilters,
  customMessage,
}: ChallengeEmptyStateProps) {
  if (hasFilters) {
    return (
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="search-outline"
            size={64}
            color={colors.light.text.tertiary}
          />
        </View>
        <Text style={styles.title}>No hay resultados</Text>
        <Text style={styles.message}>
          {customMessage ||
            "No se encontraron retos con los filtros seleccionados. Intenta modificar los filtros o buscar en otra zona."}
        </Text>
        {onResetFilters && (
          <View style={styles.buttonContainer}>
            <Button variant="outline" onPress={onResetFilters}>
              Limpiar filtros
            </Button>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons
          name="people-outline"
          size={64}
          color={colors.light.text.tertiary}
        />
      </View>
      <Text style={styles.title}>Sin retos</Text>
      <Text style={styles.message}>
        {customMessage ||
          'No hay retos activos en este momento. Crea una reserva con "Necesita rival" para publicar un reto y encontrar oponentes.'}
      </Text>
      {onCreatePress && (
        <View style={styles.buttonContainer}>
          <Button variant="primary" onPress={onCreatePress}>
            Crear un reto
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
