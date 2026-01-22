/**
 * ProposalsScreen
 * Pantalla principal de lista de propuestas
 */

import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProposals } from "../hooks/useProposals";
import { ProposalCard, FilterChips, FAB } from "../components";
import type { ProposalVM } from "../data/proposals.mock";
import { colors, spacing, typography } from "@/styles/theme";

export function ProposalsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    filteredProposals,
    sports,
    filters,
    isLoading,
    setStatusFilter,
    setSportFilter,
    refreshProposals,
  } = useProposals();

  const handleProposalPress = useCallback(
    (proposal: ProposalVM) => {
      router.push(`/(app)/(player-tabs)/proposals/${proposal.id}`);
    },
    [router]
  );

  const handleCreatePress = useCallback(() => {
    router.push("/(app)/(player-tabs)/proposals/new");
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: ProposalVM }) => (
      <ProposalCard proposal={item} onPress={() => handleProposalPress(item)} />
    ),
    [handleProposalPress]
  );

  const keyExtractor = useCallback(
    (item: ProposalVM) => item.id.toString(),
    []
  );

  const ListEmptyComponent = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="calendar-outline"
          size={64}
          color={colors.light.text.tertiary}
        />
        <Text style={styles.emptyTitle}>No hay propuestas</Text>
        <Text style={styles.emptyMessage}>
          No se encontraron propuestas con los filtros seleccionados.
          {"\n"}¡Crea una nueva!
        </Text>
      </View>
    ),
    []
  );

  const ListHeaderComponent = useCallback(
    () => (
      <FilterChips
        selectedStatus={filters.status}
        selectedSport={filters.sport}
        sports={sports}
        onStatusChange={setStatusFilter}
        onSportChange={setSportFilter}
      />
    ),
    [filters, sports, setStatusFilter, setSportFilter]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Propuestas</Text>
        <Text style={styles.subtitle}>
          {filteredProposals.length} propuesta
          {filteredProposals.length !== 1 ? "s" : ""} disponible
          {filteredProposals.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* List */}
      {isLoading && filteredProposals.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredProposals}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ListHeaderComponent={ListHeaderComponent}
          ListEmptyComponent={ListEmptyComponent}
          contentContainerStyle={[
            styles.listContent,
            filteredProposals.length === 0 && styles.listEmpty,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refreshProposals}
              colors={[colors.brand.primary]}
              tintColor={colors.brand.primary}
            />
          }
        />
      )}

      {/* FAB */}
      <FAB onPress={handleCreatePress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  header: {
    paddingHorizontal: spacing.screen.horizontal,
    paddingVertical: spacing[4],
    backgroundColor: colors.light.background.primary,
  },
  title: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  subtitle: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  listContent: {
    paddingTop: spacing[2],
    paddingBottom: spacing[20],
  },
  listEmpty: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[8],
  },
  emptyTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  emptyMessage: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
