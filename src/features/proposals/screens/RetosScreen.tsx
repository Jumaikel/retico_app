/**
 * RetosScreen
 * Pantalla principal del Feed de Retos con SegmentedTabs
 *
 * Tabs:
 * - Retos: Feed general de retos disponibles (excluye los propios)
 * - Mis Retos: Retos creados por el usuario (con subdivisión activos/vencidos)
 * - Postulados: Retos donde el usuario se ha postulado
 *
 * Mejoras implementadas:
 * - Skeleton loaders durante carga inicial
 * - Animaciones FadeIn en cards
 * - RefreshHeader con mensaje de actualización
 */

import React, { useCallback, useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useChallengesFeed } from "../hooks/useChallengesFeed";
import { useChallengeDetail } from "../hooks/useChallengeDetail";
import { useApplicationMutations } from "../hooks/useApplicationMutations";
import { useLocation } from "../hooks/useLocation";
import { ChallengeCard } from "../components/ChallengeCard";
import { ChallengeFilters } from "../components/ChallengeFilters";
import {
  ChallengeEmptyState,
  type EmptyStateVariant,
} from "../components/ChallengeEmptyState";
import { ChallengeCardSkeleton } from "../components/ChallengeCardSkeleton";
import { ApplyModal } from "../components/ApplyModal";
import { FAB, SuccessModal } from "../components";
import {
  SegmentedTabs,
  FadeIn,
  getStaggerDelay,
  RefreshHeader,
} from "@/components/ui";
import type {
  ChallengeFeedItemVM,
  ChallengeStatusFilter,
} from "../shared/types";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";

// Tipo para los tabs principales
type MainTabValue = "retos" | "mis_retos" | "postulados";

// Tipo para los sub-tabs de "Mis Retos"
type MyRetosSubTab = "activos" | "vencidos";

// Configuración de tabs principales
const MAIN_TABS: { value: MainTabValue; label: string }[] = [
  { value: "retos", label: "Retos" },
  { value: "mis_retos", label: "Mis Retos" },
  { value: "postulados", label: "Postulados" },
];

export function RetosScreen() {
  const router = useRouter();
  const currentUserId = useAuthStore((state) => state.user?.id);

  // Estado para tab principal
  const [activeTab, setActiveTab] = useState<MainTabValue>("retos");
  // Estado para sub-tab de "Mis Retos"
  const [myRetosSubTab, setMyRetosSubTab] = useState<MyRetosSubTab>("activos");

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

  // Mapear tab activo a filtro de estado del hook
  const statusFilterForTab = useMemo((): ChallengeStatusFilter => {
    switch (activeTab) {
      case "retos":
        return "all"; // Todos los retos disponibles
      case "mis_retos":
        return "my_challenges";
      case "postulados":
        return "applied";
      default:
        return "all";
    }
  }, [activeTab]);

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

  // Actualizar filtro de estado cuando cambia el tab
  useEffect(() => {
    setStatusFilter(statusFilterForTab);
  }, [statusFilterForTab, setStatusFilter]);

  // Filtrar challenges según el sub-tab de "Mis Retos"
  const filteredChallenges = useMemo(() => {
    if (activeTab !== "mis_retos") {
      return challenges;
    }
    // Filtrar por activos o vencidos
    if (myRetosSubTab === "activos") {
      return challenges.filter((c) => !c.isExpired);
    }
    return challenges.filter((c) => c.isExpired);
  }, [challenges, activeTab, myRetosSubTab]);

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

  // Mostrar instrucciones y abrir lista de canchas
  const handleCreatePress = useCallback(() => {
    Alert.alert(
      "¿Cómo crear un reto?",
      "Para crear un reto debes:\n\n1. Seleccionar una cancha\n2. Elegir fecha y horario\n3. Marcar la casilla 'Necesito rival'\n4. Llenar los detalles del reto\n5. Confirmar la reserva\n\nTe llevaremos a la lista de canchas para comenzar.",
      [
        {
          text: "Entendido",
          onPress: () => {
            router.push("/(app)/(player-tabs)/home");
          },
        },
      ],
    );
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

  // Determinar si hay filtros activos (sin contar status ya que está en tabs)
  const hasActiveFilters =
    filters.sport !== "all" ||
    filters.distance !== null ||
    filters.favoritesOnly;

  // Render item con animación FadeIn
  const renderItem = useCallback(
    ({ item, index }: { item: ChallengeFeedItemVM; index: number }) => (
      <FadeIn delay={getStaggerDelay(index, 50, 300)}>
        <ChallengeCard
          challenge={item}
          onPress={() => handleChallengePress(item)}
          onApplyPress={() => handleApplyPress(item)}
          showApplyButton={activeTab === "retos"}
          isCurrentUserOrganizer={item.organizerId === currentUserId}
        />
      </FadeIn>
    ),
    [handleChallengePress, handleApplyPress, currentUserId, activeTab],
  );

  const keyExtractor = useCallback(
    (item: ChallengeFeedItemVM) => item.id.toString(),
    [],
  );

  // Determinar variante del empty state según el contexto
  const getEmptyStateVariant = useCallback((): EmptyStateVariant => {
    switch (activeTab) {
      case "retos":
        // Si tiene filtro de favoritas activado y no hay resultados
        if (filters.favoritesOnly) {
          return "no_favorites";
        }
        // Si tiene filtro de distancia activado y no hay resultados
        if (filters.distance !== null) {
          return "no_nearby";
        }
        // Si hay otros filtros activos
        if (hasActiveFilters) {
          return "no_results";
        }
        // Sin filtros - no hay retos cerca
        return "no_nearby";
      case "mis_retos":
        return "my_challenges";
      case "postulados":
        return "applied";
      default:
        return "default";
    }
  }, [activeTab, hasActiveFilters, filters.favoritesOnly, filters.distance]);

  // Título personalizado para sub-tabs de mis retos
  const getCustomTitle = useCallback((): string | undefined => {
    if (activeTab === "mis_retos") {
      return myRetosSubTab === "activos"
        ? "No tienes retos activos"
        : "No tienes retos vencidos";
    }
    return undefined;
  }, [activeTab, myRetosSubTab]);

  const ListEmptyComponent = useCallback(
    () => (
      <ChallengeEmptyState
        variant={getEmptyStateVariant()}
        hasFilters={hasActiveFilters}
        onCreatePress={handleCreatePress}
        onResetFilters={hasActiveFilters ? resetFilters : undefined}
        onIncreaseRadius={
          filters.distance !== null ? () => setDistanceFilter(null) : undefined
        }
        customTitle={getCustomTitle()}
      />
    ),
    [
      getEmptyStateVariant,
      hasActiveFilters,
      handleCreatePress,
      resetFilters,
      getCustomTitle,
      filters.distance,
      setDistanceFilter,
    ],
  );

  // Header con filtros (solo en tab "Retos")
  const ListHeaderComponent = useCallback(() => {
    if (activeTab !== "retos") {
      return null;
    }
    return (
      <ChallengeFilters
        selectedSport={filters.sport}
        selectedDistance={filters.distance}
        favoritesOnly={filters.favoritesOnly}
        sports={sports}
        onSportChange={setSportFilter}
        onDistanceChange={setDistanceFilter}
        onFavoritesChange={setFavoritesFilter}
        onLocationRequest={handleLocationRequest}
        locationAvailable={locationAvailable && permissionStatus === "granted"}
        locationLoading={locationLoading}
        showDistanceFilter={locationAvailable}
        showFavoritesFilter
      />
    );
  }, [
    activeTab,
    filters,
    sports,
    setSportFilter,
    setDistanceFilter,
    setFavoritesFilter,
    handleLocationRequest,
    locationAvailable,
    permissionStatus,
    locationLoading,
  ]);

  const ListFooterComponent = useCallback(
    () =>
      isFetchingNextPage ? (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color={colors.brand.primary} />
        </View>
      ) : null,
    [isFetchingNextPage],
  );

  // Contar retos activos y vencidos para mostrar en sub-tabs
  const activeCount = useMemo(
    () => challenges.filter((c) => !c.isExpired).length,
    [challenges],
  );
  const expiredCount = useMemo(
    () => challenges.filter((c) => c.isExpired).length,
    [challenges],
  );

  return (
    <>
      <View style={styles.container}>
        {/* Tabs principales */}
        <View style={styles.tabsContainer}>
          <SegmentedTabs
            tabs={MAIN_TABS}
            value={activeTab}
            onChange={setActiveTab}
          />
        </View>

        {/* Sub-tabs para "Mis Retos" */}
        {activeTab === "mis_retos" && (
          <View style={styles.subTabsContainer}>
            <View style={styles.subTabsRow}>
              <Pressable
                style={[
                  styles.subTabButton,
                  myRetosSubTab === "activos" && styles.subTabButtonActive,
                ]}
                onPress={() => setMyRetosSubTab("activos")}
              >
                <Text
                  style={[
                    styles.subTabText,
                    myRetosSubTab === "activos" && styles.subTabTextActive,
                  ]}
                >
                  Activos ({activeCount})
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.subTabButton,
                  myRetosSubTab === "vencidos" && styles.subTabButtonActive,
                ]}
                onPress={() => setMyRetosSubTab("vencidos")}
              >
                <Text
                  style={[
                    styles.subTabText,
                    myRetosSubTab === "vencidos" && styles.subTabTextActive,
                  ]}
                >
                  Vencidos ({expiredCount})
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* RefreshHeader con mensaje */}
        <RefreshHeader
          isRefreshing={isRefetching && !isFetchingNextPage}
          message="Actualizando retos..."
          successMessage="¡Retos actualizados!"
        />

        {/* Feed de retos con skeleton loader */}
        {isLoading && challenges.length === 0 ? (
          <View style={styles.skeletonContainer}>
            {activeTab === "retos" && <ListHeaderComponent />}
            <ChallengeCardSkeleton count={4} />
          </View>
        ) : (
          <FlatList
            data={filteredChallenges}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListHeaderComponent={ListHeaderComponent}
            ListEmptyComponent={ListEmptyComponent}
            ListFooterComponent={ListFooterComponent}
            contentContainerStyle={[
              styles.listContent,
              filteredChallenges.length === 0 && styles.listEmpty,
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
  tabsContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.surface.primary,
  },
  subTabsContainer: {
    backgroundColor: colors.light.surface.primary,
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  subTabsRow: {
    flexDirection: "row",
    gap: spacing[2],
  },
  subTabButton: {
    flex: 1,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: spacing[2],
    backgroundColor: colors.light.background.tertiary,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  subTabButtonActive: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  subTabText: {
    ...typography.variants.labelSmall,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  subTabTextActive: {
    color: colors.light.surface.primary,
    fontWeight: "600",
  },
  skeletonContainer: {
    flex: 1,
    paddingTop: spacing[2],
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
