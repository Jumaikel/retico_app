/**
 * ProposalsScreen
 * Pantalla principal de lista de propuestas
 *
 * PR2: Añadido filtro de distancia con geolocalización
 * Añadido infinite scroll (paginación)
 */

import React, { useCallback, useEffect } from "react";
import { View, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from "react-native";
import { useRouter, Stack } from "expo-router";
import { useProposalsList } from "../hooks/useProposalsList";
import { useLocation } from "../hooks/useLocation";
import { ProposalCard, FilterChips, FAB } from "../components";
import { EmptyState, LoadingState } from "@/components/ui";
import type { ProposalListItemVM } from "../utils/proposalMappers";
import { colors, spacing } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export function ProposalsScreen() {
  const router = useRouter();
  const currentUserId = useAuthStore((state) => state.user?.id);

  // Location hook for geo filtering
  const {
    location,
    permissionStatus,
    isLoading: locationLoading,
    requestLocation,
    isAvailable: locationAvailable,
  } = useLocation();

  const {
    proposals,
    sports,
    filters,
    isLoading,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    setStatusFilter,
    setSportFilter,
    setDistanceFilter,
    setUserLocation,
    refetch,
    fetchNextPage,
  } = useProposalsList({ currentUserId });

  // Update user location when it changes
  useEffect(() => {
    if (location) {
      setUserLocation(location);
    }
  }, [location, setUserLocation]);

  const handleProposalPress = useCallback(
    (proposal: ProposalListItemVM) => {
      router.push(`/(app)/(player-tabs)/proposals/${proposal.id}`);
    },
    [router],
  );

  const handleCreatePress = useCallback(() => {
    router.push("/(app)/(player-tabs)/proposals/new");
  }, [router]);

  const handleLocationRequest = useCallback(async () => {
    await requestLocation();
  }, [requestLocation]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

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
        selectedDistance={filters.distance}
        sports={sports}
        onStatusChange={setStatusFilter}
        onSportChange={setSportFilter}
        onDistanceChange={setDistanceFilter}
        onLocationRequest={handleLocationRequest}
        locationAvailable={locationAvailable && permissionStatus === "granted"}
        locationLoading={locationLoading}
        showDistanceFilter={locationAvailable}
      />
    ),
    [
      filters,
      sports,
      setStatusFilter,
      setSportFilter,
      setDistanceFilter,
      handleLocationRequest,
      locationAvailable,
      permissionStatus,
      locationLoading,
    ],
  );

  const ListFooterComponent = useCallback(
    () =>
      isFetchingNextPage ? (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color={colors.brand.primary} />
        </View>
      ) : null,
    [isFetchingNextPage],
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
            ListFooterComponent={ListFooterComponent}
            contentContainerStyle={[
              styles.listContent,
              proposals.length === 0 && styles.listEmpty,
            ]}
            showsVerticalScrollIndicator={false}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.3}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && !isFetchingNextPage}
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
  footerLoader: {
    paddingVertical: spacing[4],
    alignItems: "center",
  },
});
