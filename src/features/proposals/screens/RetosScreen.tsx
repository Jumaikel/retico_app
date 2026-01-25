/**
 * RetosScreen
 * Pantalla principal del Feed de Retos
 *
 * Un RETO se crea cuando una reserva tiene rsv_necesita_rival = 'SI'
 * El usuario puede:
 * - Ver retos disponibles cerca
 * - Filtrar por estado, deporte, distancia, favoritas
 * - Postularse a un reto (especificando cantidad de jugadores)
 */

import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useChallengesFeed } from "../hooks/useChallengesFeed";
import { useChallengeDetail } from "../hooks/useChallengeDetail";
import { useApplicationMutations } from "../hooks/useApplicationMutations";
import { useLocation } from "../hooks/useLocation";
import { ChallengeCard } from "../components/ChallengeCard";
import { ChallengeFilters } from "../components/ChallengeFilters";
import { ChallengeEmptyState } from "../components/ChallengeEmptyState";
import { ApplyModal } from "../components/ApplyModal";
import { FAB, SuccessModal } from "../components";
import { LoadingState } from "@/components/ui";
import type { ChallengeFeedItemVM } from "../shared/types";
import { colors, spacing } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

export function RetosScreen() {
  const router = useRouter();
  const currentUserId = useAuthStore((state) => state.user?.id);

  // Estado para modal de postulación
  const [selectedChallengeId, setSelectedChallengeId] = useState<number | null>(
    null,
  );
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Hook de ubicación para filtros geo
  const {
    location,
    permissionStatus,
    isLoading: locationLoading,
    requestLocation,
    isAvailable: locationAvailable,
  } = useLocation();

  // Hook principal del feed
  const {
    challenges,
    sports,
    filters,
    isLoading,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    setStatusFilter,
    setSportFilter,
    setDistanceFilter,
    setFavoritesFilter,
    setUserLocation,
    resetFilters,
    refetch,
    fetchNextPage,
  } = useChallengesFeed({ currentUserId });

  // Hook de detalle para el modal (solo cuando hay selección)
  const { challenge: selectedChallenge, isLoading: isLoadingDetail } =
    useChallengeDetail({
      challengeId: selectedChallengeId || 0,
      currentUserId,
      enabled: !!selectedChallengeId,
    });

  // Hook de mutaciones para postularse
  const { apply, isApplying } = useApplicationMutations({
    currentUserId,
    challengeId: selectedChallengeId || undefined,
    onApplySuccess: () => {
      setShowApplyModal(false);
      setShowSuccessModal(true);
      refetch();
    },
  });

  // Actualizar ubicación del usuario cuando cambie
  useEffect(() => {
    if (location) {
      setUserLocation(location);
    }
  }, [location, setUserLocation]);

  // Navegación al detalle del reto
  const handleChallengePress = useCallback(
    (challenge: ChallengeFeedItemVM) => {
      router.push(`/(app)/(player-tabs)/proposals/${challenge.id}`);
    },
    [router],
  );

  // Abrir modal de postulación
  const handleApplyPress = useCallback((challenge: ChallengeFeedItemVM) => {
    setSelectedChallengeId(challenge.id);
    setShowApplyModal(true);
  }, []);

  // Crear nuevo reserva
  const handleCreatePress = useCallback(() => {
    router.push("/(app)/reservations/select-court");
  }, [router]);

  // Solicitar ubicación
  const handleLocationRequest = useCallback(async () => {
    await requestLocation();
  }, [requestLocation]);

  // Infinite scroll
  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Confirmar postulación
  const handleConfirmApply = useCallback(
    async (playersCount: number) => {
      await apply(playersCount);
    },
    [apply],
  );

  // Cerrar modales
  const handleCloseApplyModal = useCallback(() => {
    setShowApplyModal(false);
    setSelectedChallengeId(null);
  }, []);

  const handleCloseSuccessModal = useCallback(() => {
    setShowSuccessModal(false);
    setSelectedChallengeId(null);
  }, []);

  // Determinar si hay filtros activos
  const hasActiveFilters =
    filters.status !== "all" ||
    filters.sport !== "all" ||
    filters.distance !== null ||
    filters.favoritesOnly;

  // Render item
  const renderItem = useCallback(
    ({ item }: { item: ChallengeFeedItemVM }) => (
      <ChallengeCard
        challenge={item}
        onPress={() => handleChallengePress(item)}
        onApplyPress={() => handleApplyPress(item)}
        showApplyButton
        isCurrentUserOrganizer={item.organizerId === currentUserId}
      />
    ),
    [handleChallengePress, handleApplyPress, currentUserId],
  );

  const keyExtractor = useCallback(
    (item: ChallengeFeedItemVM) => item.id.toString(),
    [],
  );

  const ListEmptyComponent = useCallback(
    () => (
      <ChallengeEmptyState
        hasFilters={hasActiveFilters}
        onCreatePress={handleCreatePress}
        onResetFilters={hasActiveFilters ? resetFilters : undefined}
      />
    ),
    [hasActiveFilters, handleCreatePress, resetFilters],
  );

  const ListHeaderComponent = useCallback(
    () => (
      <ChallengeFilters
        selectedStatus={filters.status}
        selectedSport={filters.sport}
        selectedDistance={filters.distance}
        favoritesOnly={filters.favoritesOnly}
        sports={sports}
        onStatusChange={setStatusFilter}
        onSportChange={setSportFilter}
        onDistanceChange={setDistanceFilter}
        onFavoritesChange={setFavoritesFilter}
        onLocationRequest={handleLocationRequest}
        locationAvailable={locationAvailable && permissionStatus === "granted"}
        locationLoading={locationLoading}
        showDistanceFilter={locationAvailable}
        showFavoritesFilter // Siempre mostrar, el servicio logea si no hay favoritas
      />
    ),
    [
      filters,
      sports,
      setStatusFilter,
      setSportFilter,
      setDistanceFilter,
      setFavoritesFilter,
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
      <View style={styles.container}>
        {isLoading && challenges.length === 0 ? (
          <LoadingState />
        ) : (
          <FlatList
            data={challenges}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListHeaderComponent={ListHeaderComponent}
            ListEmptyComponent={ListEmptyComponent}
            ListFooterComponent={ListFooterComponent}
            contentContainerStyle={[
              styles.listContent,
              challenges.length === 0 && styles.listEmpty,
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

      {/* Modal de Postulación */}
      <ApplyModal
        visible={showApplyModal}
        challenge={selectedChallenge}
        onClose={handleCloseApplyModal}
        onConfirm={handleConfirmApply}
        isLoading={isApplying || isLoadingDetail}
      />

      {/* Modal de Éxito */}
      <SuccessModal
        visible={showSuccessModal}
        onClose={handleCloseSuccessModal}
        title="¡Postulación enviada!"
        message="Tu postulación ha sido enviada al organizador. Te notificaremos cuando sea aceptada."
      />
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
