/**
 * ProposalsScreen
 * Pantalla principal de lista de propuestas
 */

import React, { useCallback } from "react";
import { View, StyleSheet, FlatList, RefreshControl } from "react-native";
import { useRouter, Stack } from "expo-router";
import { useProposals } from "../hooks/useProposals";
import { ProposalCard, FilterChips, FAB } from "../components";
import { EmptyState, LoadingState } from "@/components/ui";
import type { ProposalVM } from "../data/proposals.mock";
import { colors, spacing } from "@/styles/theme";

export function ProposalsScreen() {
  const router = useRouter();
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
    [router],
  );

  const handleCreatePress = useCallback(() => {
    router.push("/(app)/(player-tabs)/proposals/new");
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: ProposalVM }) => (
      <ProposalCard proposal={item} onPress={() => handleProposalPress(item)} />
    ),
    [handleProposalPress],
  );

  const keyExtractor = useCallback(
    (item: ProposalVM) => item.id.toString(),
    [],
  );

  const ListEmptyComponent = useCallback(
    () => (
      <EmptyState
        icon="calendar-outline"
        title="No hay propuestas"
        message="No se encontraron propuestas con los filtros seleccionados. ¡Crea una nueva!"
      />
    ),
    [],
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
    [filters, sports, setStatusFilter, setSportFilter],
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: "Propuestas",
          headerStyle: { backgroundColor: colors.light.background.primary },
          headerTintColor: colors.light.text.primary,
        }}
      />

      <View style={styles.container}>
        {isLoading && filteredProposals.length === 0 ? (
          <LoadingState />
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

        <FAB onPress={handleCreatePress} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  listContent: {
    paddingTop: spacing[2],
    paddingBottom: spacing[20],
  },
  listEmpty: {
    flex: 1,
  },
});
