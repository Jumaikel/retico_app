/**
 * AdminRetosScreen
 * Pantalla principal del Feed de Retos para Administradores con SegmentedTabs
 *
 * Tabs:
 * - Retos: Feed de retos en las canchas del administrador (filtrado por canchas propias)
 * - Mis Retos: Retos creados por el administrador (con subdivisión activos/vencidos)
 *
 * Los administradores NO pueden postularse a retos, solo verlos y crear los suyos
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
import { useAdminChallengesFeed } from "../hooks/useAdminChallengesFeed";
import { ChallengeCard } from "../components/ChallengeCard";
import {
  ChallengeEmptyState,
  type EmptyStateVariant,
} from "../components/ChallengeEmptyState";
import { ChallengeCardSkeleton } from "../components/ChallengeCardSkeleton";
import { FAB } from "../components";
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

// Tipo para los tabs principales
type MainTabValue = "retos" | "mis_retos";

// Tipo para los sub-tabs de "Mis Retos"
type MyRetosSubTab = "activos" | "vencidos";

// Configuración de tabs principales
const MAIN_TABS: { value: MainTabValue; label: string }[] = [
  { value: "retos", label: "Retos" },
  { value: "mis_retos", label: "Mis Retos" },
];

interface AdminRetosScreenProps {
  /** Si true, solo muestra "Mis Retos" sin tabs principales */
  showOnlyMyChallenges?: boolean;
}

export function AdminRetosScreen({
  showOnlyMyChallenges = false,
}: AdminRetosScreenProps) {
  const router = useRouter();
  const currentUserId = useAuthStore((state) => state.user?.id);

  // Estado para tab principal (forzar a "mis_retos" si showOnlyMyChallenges es true)
  const [activeTab, setActiveTab] = useState<MainTabValue>(
    showOnlyMyChallenges ? "mis_retos" : "retos",
  );
  // Estado para sub-tab de "Mis Retos"
  const [myRetosSubTab, setMyRetosSubTab] = useState<MyRetosSubTab>("activos");

  const [refreshing, setRefreshing] = useState(false);

  // Hook para tab "Retos" (filtrado por canchas del admin)
  const {
    challenges: adminChallenges,
    sports: adminSports,
    filters: adminFilters,
    isLoading: isLoadingAdmin,
    isFetchingNextPage: isFetchingNextPageAdmin,
    hasNextPage: hasNextPageAdmin,
    setSportFilter: setAdminSportFilter,
    resetFilters: resetAdminFilters,
    refetch: refetchAdmin,
    fetchNextPage: fetchNextPageAdmin,
  } = useAdminChallengesFeed({
    adminId: currentUserId || 0,
    enabled: activeTab === "retos",
  });

  // Mapear tab activo a filtro de estado para hook normal
  const statusFilterForTab = useMemo((): ChallengeStatusFilter => {
    if (activeTab === "mis_retos") {
      return "my_challenges";
    }
    return "all";
  }, [activeTab]);

  // Hook para tab "Mis Retos"
  const {
    challenges: normalChallenges,
    sports: normalSports,
    filters: normalFilters,
    isLoading: isLoadingNormal,
    isFetchingNextPage: isFetchingNextPageNormal,
    hasNextPage: hasNextPageNormal,
    setStatusFilter,
    setSportFilter: setNormalSportFilter,
    resetFilters: resetNormalFilters,
    refetch: refetchNormal,
    fetchNextPage: fetchNextPageNormal,
  } = useChallengesFeed({
    currentUserId,
    enabled: activeTab !== "retos",
  });

  // Actualizar filtro de estado cuando cambia el tab (solo para tabs normales)
  useEffect(() => {
    if (activeTab !== "retos") {
      setStatusFilter(statusFilterForTab);
    }
  }, [statusFilterForTab, setStatusFilter, activeTab]);

  // Seleccionar datos según el tab activo
  const challenges = activeTab === "retos" ? adminChallenges : normalChallenges;
  const sports = activeTab === "retos" ? adminSports : normalSports;
  const filters = activeTab === "retos" ? adminFilters : normalFilters;
  const isLoading = activeTab === "retos" ? isLoadingAdmin : isLoadingNormal;
  const isFetchingNextPage =
    activeTab === "retos" ? isFetchingNextPageAdmin : isFetchingNextPageNormal;
  const hasNextPage =
    activeTab === "retos" ? hasNextPageAdmin : hasNextPageNormal;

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

  // Navegación al detalle del reto
  const handleChallengePress = useCallback(
    (challenge: ChallengeFeedItemVM) => {
      router.push(`/(app)/(player-tabs)/proposals/${challenge.id}`);
    },
    [router],
  );

  // Navegación a la reserva asociada
  const handleViewReservationPress = useCallback(
    (challenge: ChallengeFeedItemVM) => {
      router.push(`/(app)/reservations/${challenge.reservationId}`);
    },
    [router],
  );

  // Refresh manual
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (activeTab === "retos") {
      await refetchAdmin();
    } else {
      await refetchNormal();
    }
    setRefreshing(false);
  }, [refetchAdmin, refetchNormal, activeTab]);

  // Mostrar instrucciones y redirigir a tab de canchas para crear reto
  const handleCreatePress = useCallback(() => {
    Alert.alert(
      "¿Cómo crear un reto?",
      "Para crear un reto debes:\n\n1. Ir a tus canchas\n2. Crear una reserva\n3. Marcar la casilla 'Necesita rival'\n4. Llenar los detalles del reto\n5. Confirmar la reserva\n\nTe llevaremos al tab de Canchas para comenzar.",
      [
        {
          text: "Entendido",
          onPress: () => {
            router.push("/(app)/(admin-tabs)/courts");
          },
        },
      ],
    );
  }, [router]);

  // Infinite scroll
  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      if (activeTab === "retos") {
        fetchNextPageAdmin();
      } else {
        fetchNextPageNormal();
      }
    }
  }, [
    hasNextPage,
    isFetchingNextPage,
    fetchNextPageAdmin,
    fetchNextPageNormal,
    activeTab,
  ]);

  // Determinar si hay filtros activos
  const hasActiveFilters = filters.sport !== "all";

  // Handler de filtros según tab
  const handleSportFilterChange = useCallback(
    (sportId: string | null) => {
      if (activeTab === "retos") {
        setAdminSportFilter(sportId || "all");
      } else {
        setNormalSportFilter(sportId || "all");
      }
    },
    [activeTab, setAdminSportFilter, setNormalSportFilter],
  );

  const handleResetFilters = useCallback(() => {
    if (activeTab === "retos") {
      resetAdminFilters();
    } else {
      resetNormalFilters();
    }
  }, [activeTab, resetAdminFilters, resetNormalFilters]);

  // Render item con animación FadeIn
  const renderItem = useCallback(
    ({ item, index }: { item: ChallengeFeedItemVM; index: number }) => (
      <FadeIn delay={getStaggerDelay(index, 50, 300)}>
        <ChallengeCard
          challenge={item}
          onPress={() => handleChallengePress(item)}
          onViewReservationPress={() => handleViewReservationPress(item)}
          showApplyButton={false}
          isCurrentUserOrganizer={item.organizerId === currentUserId}
        />
      </FadeIn>
    ),
    [handleChallengePress, handleViewReservationPress, currentUserId],
  );

  const keyExtractor = useCallback(
    (item: ChallengeFeedItemVM) => item.id.toString(),
    [],
  );

  // Determinar variante del empty state según el contexto
  const getEmptyStateVariant = useCallback((): EmptyStateVariant => {
    if (activeTab === "retos") {
      if (hasActiveFilters) {
        return "no_results";
      }
      return "no_nearby";
    }
    return "my_challenges";
  }, [activeTab, hasActiveFilters]);

  // Título personalizado para sub-tabs de mis retos
  const getCustomTitle = useCallback((): string | undefined => {
    if (activeTab === "mis_retos") {
      return myRetosSubTab === "activos"
        ? "No tienes retos activos"
        : "No tienes retos vencidos";
    }
    if (activeTab === "retos") {
      return "No hay retos en tus canchas";
    }
    return undefined;
  }, [activeTab, myRetosSubTab]);

  const ListEmptyComponent = useCallback(
    () => (
      <ChallengeEmptyState
        variant={getEmptyStateVariant()}
        hasFilters={hasActiveFilters}
        onCreatePress={handleCreatePress}
        onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
        customTitle={getCustomTitle()}
      />
    ),
    [
      getEmptyStateVariant,
      hasActiveFilters,
      handleCreatePress,
      handleResetFilters,
      getCustomTitle,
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
    <View style={styles.container}>
      {/* Tabs principales - solo mostrar si no es showOnlyMyChallenges */}
      {!showOnlyMyChallenges && (
        <View style={styles.tabsContainer}>
          <SegmentedTabs
            tabs={MAIN_TABS}
            value={activeTab}
            onChange={setActiveTab}
          />
        </View>
      )}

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

      {/* Filtros (solo en tab "Retos") */}
      {activeTab === "retos" && (
        <FilterChips
          options={sportOptions}
          selectedOption={filters.sport === "all" ? null : filters.sport}
          showFavoritesFilter={false}
          onSelectOption={handleSportFilterChange}
          onClearFilters={handleResetFilters}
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
