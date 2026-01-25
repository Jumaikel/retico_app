/**
 * ListTab Component
 * Tab que muestra las canchas en formato de tarjetas
 */

import React from "react";
import {
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Text,
  RefreshControl,
} from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { CourtListCard } from "@/features/courts/components/CourtListCard";
import type { CourtWithDistance } from "@/features/courts/services/courts.service";

interface ListTabProps {
  courts: CourtWithDistance[];
  isLoading: boolean;
  onCourtPress?: (courtId: string) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function ListTab({
  courts,
  isLoading,
  onCourtPress,
  refreshing = false,
  onRefresh,
}: ListTabProps) {
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (courts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          No hay canchas disponibles con los filtros seleccionados
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={courts}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <CourtListCard
          court={item}
          onPress={() => onCourtPress?.(item.id.toString())}
        />
      )}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.brand.primary]}
          tintColor={colors.brand.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
    padding: spacing[4],
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
});
