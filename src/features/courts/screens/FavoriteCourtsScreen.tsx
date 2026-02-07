/**
 * FavoriteCourtsScreen
 * Pantalla que muestra las canchas favoritas del usuario
 */

import React from "react";
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
} from "react-native";
import { colors, spacing } from "@/styles/theme";
import { ListSkeleton } from "@/components/ui";
import { EmptyState } from "@/components/ui/EmptyState";
import { CourtListCard } from "../components/CourtListCard";
import { useFavoriteCourts } from "../hooks/useFavoriteCourts";
import { useAuthStore } from "@/store/authStore";

interface FavoriteCourtsScreenProps {
  onCourtPress?: (courtId: string) => void;
}

export function FavoriteCourtsScreen({
  onCourtPress,
}: FavoriteCourtsScreenProps) {
  const { user } = useAuthStore();
  const { courts, isLoading, error, refetch } = useFavoriteCourts(user?.id);

  const handleRefresh = async () => {
    await refetch();
  };

  if (isLoading && courts.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ListSkeleton count={4} />
      </View>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon="heart-outline"
        title="Error al cargar favoritos"
        message={error.message || "Ocurrió un error inesperado"}
      />
    );
  }

  if (courts.length === 0) {
    return (
      <EmptyState
        icon="heart-outline"
        title="Sin canchas favoritas"
        message="Agrega canchas a favoritos para verlas aquí"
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
          refreshing={isLoading}
          onRefresh={handleRefresh}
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
    backgroundColor: colors.light.background.primary,
    padding: spacing[4],
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
    backgroundColor: colors.light.background.primary,
  },
});
