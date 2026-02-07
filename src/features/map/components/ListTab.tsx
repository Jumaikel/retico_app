/**
 * ListTab Component
 * Tab que muestra las canchas en formato de tarjetas
 */

import React from "react";
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
} from "react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { ListSkeleton } from "@/components/ui/SkeletonLoaders";
import { EmptyState } from "@/components/ui/EmptyState";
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
    return <ListSkeleton count={5} />;
  }

  if (courts.length === 0) {
    return (
      <EmptyState
        icon="location-outline"
        title="Sin canchas"
        message="No hay canchas disponibles con los filtros seleccionados"
      />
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
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
});
