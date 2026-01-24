/**
 * ProposalsScreen
 * Pantalla principal de lista de propuestas
 *
 * Actualizado para usar useProposalsList con datos reales de Supabase
 */

import React, { useCallback } from "react";
import { View, StyleSheet, FlatList, RefreshControl } from "react-native";
import { useRouter, Stack } from "expo-router";
import { useProposalsList } from "../hooks/useProposalsList";
import { ProposalCard, FilterChips, FAB } from "../components";
import { EmptyState, LoadingState } from "@/components/ui";
import type { ProposalListItemVM } from "../utils/proposalMappers";
import { colors, spacing } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export function ProposalsScreen() {
  const router = useRouter();
  const currentUserId = useAuthStore((state) => state.user?.id);

  const {
    proposals,
    sports,
    filters,
    isLoading,
    setStatusFilter,
    setSportFilter,
    refetch,
  } = useProposalsList({ currentUserId });

  const handleProposalPress = useCallback(
    (proposal: ProposalListItemVM) => {
      router.push(`/(app)/(player-tabs)/proposals/${proposal.id}`);
    },
    [router],
  );

  const handleCreatePress = useCallback(() => {
    router.push("/(app)/(player-tabs)/proposals/new");
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: ProposalListItemVM }) => (
      <ProposalCard proposal={item} onPress={() => handleProposalPress(item)} />
    ),
    [handleProposalPress],
  );

  const keyExtractor = useCallback(
    (item: ProposalListItemVM) => item.id.toString(),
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
        {isLoading && proposals.length === 0 ? (
          <LoadingState />
        ) : (
          <FlatList
            data={proposals}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListHeaderComponent={ListHeaderComponent}
            ListEmptyComponent={ListEmptyComponent}
            contentContainerStyle={[
              styles.listContent,
              proposals.length === 0 && styles.listEmpty,
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={refetch}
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
