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
import { useApplicationMutations } from "../hooks/useApplicationMutations";
import { useLocation } from "../hooks/useLocation";
import { ChallengeCard } from "../components/ChallengeCard";
import {
  ChallengeEmptyState,
  type EmptyStateVariant,
} from "../components/ChallengeEmptyState";
import { ChallengeCardSkeleton } from "../components/ChallengeCardSkeleton";
import { FAB } from "../components";
import { ActionModal } from "@/components/ui";
import {
  SegmentedTabs,
  FadeIn,
  getStaggerDelay,
  FilterChips,
} from "@/components/ui";
import type {
  ChallengeFeedItemVM,
  ChallengeStatusFilter,
} from "../shared/types";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";
import { BANNER_HEIGHT, TAB_BAR_HEIGHT, useAds } from "@/features/ads";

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
  const { canShowAds } = useAds();

  // Estado para tab principal
  const [activeTab, setActiveTab] = useState<MainTabValue>("retos");
  // Estado para sub-tab de "Mis Retos"
  const [myRetosSubTab, setMyRetosSubTab] = useState<MyRetosSubTab>("activos");

  // Estado para modal de éxito y challengeId seleccionado
  const [selectedChallengeId, setSelectedChallengeId] = useState<number | null>(
    null,
  );
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Hook de ubicación para filtros geo
  const { location } = useLocation();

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

  // Hook de mutaciones para postularse y cancelar
  const { apply, isApplying, cancel, isCancelling } = useApplicationMutations({
    currentUserId,
    challengeId: selectedChallengeId || undefined,
    onApplySuccess: () => {
      setShowSuccessModal(true);
      setSelectedChallengeId(null);
      refetch();
    },
    onCancelSuccess: () => {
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

  // Aplicar a reto directamente (sin modal como ProposalDetailScreen)
  const handleApplyPress = useCallback(
    async (challenge: ChallengeFeedItemVM) => {
      setSelectedChallengeId(challenge.id);
      try {
        // Aplicar con 1 jugador por defecto (el usuario mismo)
        await apply(1);
      } catch {
        Alert.alert(
          "Error",
          "No se pudo enviar la postulación. Inténtalo de nuevo.",
        );
        setSelectedChallengeId(null);
      }
    },
    [apply],
  );

  // Enviar mensaje al organizador
  const handleMessagePress = useCallback(
    (challenge: ChallengeFeedItemVM) => {
      if (challenge.applicationId) {
        router.push(`/(app)/(player-tabs)/messages/${challenge.applicationId}`);
      } else {
        router.push("/(app)/(player-tabs)/messages");
      }
    },
    [router],
  );

  // Cancelar postulación
  const handleCancelPress = useCallback(
    async (challenge: ChallengeFeedItemVM) => {
      if (!challenge.applicationId) {
        Alert.alert("Error", "No se encontró la postulación.");
        return;
      }

      Alert.alert(
        "Cancelar postulación",
        "¿Estás seguro de que deseas cancelar tu postulación a este reto?",
        [
          { text: "No", style: "cancel" },
          {
            text: "Sí, cancelar",
            style: "destructive",
            onPress: async () => {
              try {
                await cancel(challenge.applicationId!);
              } catch {
                Alert.alert(
                  "Error",
                  "No se pudo cancelar la postulación. Inténtalo de nuevo.",
                );
              }
            },
          },
        ],
      );
    },
    [cancel],
  );

  // Refresh manual
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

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

  // Infinite scroll
  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Cerrar modal de éxito
  const handleCloseSuccessModal = useCallback(() => {
    setShowSuccessModal(false);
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
          onCancelPress={
            item.hasApplied ? () => handleCancelPress(item) : undefined
          }
          onMessagePress={
            item.hasApplied ? () => handleMessagePress(item) : undefined
          }
          showApplyButton={activeTab === "retos"}
          isCurrentUserOrganizer={item.organizerId === currentUserId}
        />
      </FadeIn>
    ),
    [
      handleChallengePress,
      handleApplyPress,
      handleCancelPress,
      handleMessagePress,
      currentUserId,
      activeTab,
    ],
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

  // Mapear sports a FilterOption format
  const sportOptions = useMemo(
    () =>
      sports.map((sport) => ({
        id: sport.name,
        name: sport.name,
      })),
    [sports],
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

        {/* Filtros (solo en tab "Retos" y "Postulados") */}
        {(activeTab === "retos" || activeTab === "postulados") && (
          <FilterChips
            options={sportOptions}
            selectedOption={filters.sport === "all" ? null : filters.sport}
            showFavoritesFilter={true}
            favoritesActive={filters.favoritesOnly}
            onSelectOption={(sportId) => setSportFilter(sportId || "all")}
            onToggleFavorites={() => setFavoritesFilter(!filters.favoritesOnly)}
            onClearFilters={resetFilters}
          />
        )}

        {/* Feed de retos con skeleton loader */}
        {isLoading && challenges.length === 0 ? (
          <View style={styles.skeletonContainer}>
            <ChallengeCardSkeleton count={4} />
          </View>
        ) : (
          <FlatList
            data={filteredChallenges}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListEmptyComponent={ListEmptyComponent}
            ListFooterComponent={ListFooterComponent}
            contentContainerStyle={[
              styles.listContent,
              filteredChallenges.length === 0 && styles.listEmpty,
              canShowAds && { paddingBottom: BANNER_HEIGHT },
            ]}
            showsVerticalScrollIndicator={false}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.3}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[colors.brand.primary]}
                tintColor={colors.brand.primary}
              />
            }
          />
        )}

        <FAB onPress={handleCreatePress} />
      </View>

      {/* Modal de Éxito */}
      <ActionModal
        visible={showSuccessModal}
        onClose={handleCloseSuccessModal}
        variant="success"
        title="¡Postulación enviada!"
        message="El organizador revisará tu solicitud y te notificaremos cuando haya una respuesta."
        primaryLabel="Entendido"
        onPrimary={handleCloseSuccessModal}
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
