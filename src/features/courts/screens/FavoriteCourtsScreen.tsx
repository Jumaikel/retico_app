/**
 * FavoriteCourtsScreen
 * Pantalla que muestra las canchas favoritas del usuario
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
import { Heart } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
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
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Cargando favoritos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.emptyContainer}>
        <Heart size={48} color={colors.light.text.tertiary} />
        <Text style={styles.emptyTitle}>Error al cargar favoritos</Text>
        <Text style={styles.emptyText}>
          {error.message || "Ocurrió un error inesperado"}
        </Text>
      </View>
    );
  }

  if (courts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Heart size={48} color={colors.light.text.tertiary} />
        <Text style={styles.emptyTitle}>Sin canchas favoritas</Text>
        <Text style={styles.emptyText}>
          Agrega canchas a favoritos para verlas aquí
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
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
    gap: spacing[4],
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
    padding: spacing[6],
    gap: spacing[3],
  },
  emptyTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
    backgroundColor: colors.light.background.primary,
  },
});
