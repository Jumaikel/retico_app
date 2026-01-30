/**
 * Admin Courts Screen
 * Pantalla de gestión de canchas para administradores
 */

import React, { useCallback } from "react";
import {
  View,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";
import {
  CreateCourtCTA,
  CourtsStats,
  CourtCard,
} from "../components/CourtsComponents";
import { useAdminCourts } from "../hooks/useAdminCourts";
import { canCreateCourt } from "@/features/plans/services/plans.service";
import { useAuthStore } from "@/store/authStore";
import type { Court } from "../types";

export default function AdminCourtsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  // Cargar canchas del administrador
  const { courts, loading, stats, toggleCourtStatus, refetch } =
    useAdminCourts();

  // Recargar canchas cuando la pantalla se enfoca
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  // Handlers
  const goToNew = useCallback(async () => {
    if (!user?.id) {
      Alert.alert("Error", "Debes iniciar sesión para crear una cancha");
      return;
    }

    // Verificar límites del plan antes de navegar
    const { canCreate, maxCourts } = await canCreateCourt(
      user.id,
      courts.length,
    );

    if (!canCreate) {
      Alert.alert(
        "Límite alcanzado",
        `Has alcanzado el límite de canchas de tu plan (${maxCourts} canchas).\n\nPara crear más canchas, actualiza tu suscripción.`,
        [{ text: "Entendido", style: "default" }],
      );
      return;
    }

    router.push("/courts/create");
  }, [router, user, courts.length]);

  const goToEdit = useCallback(
    (courtId: number) => {
      router.push(`/courts/${courtId}/edit`);
    },
    [router],
  );

  const goToDetail = useCallback(
    (courtId: number) => {
      router.push(`/courts/${courtId}`);
    },
    [router],
  );

  const goToReservations = useCallback(
    (courtId: number) => {
      router.push(`/(admin-tabs)/reservations?courtId=${courtId}`);
    },
    [router],
  );

  const handleSchedule = useCallback(
    (courtId: number) => {
      router.push(`/courts/${courtId}/schedules`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: Court }) => (
      <CourtCard
        court={item}
        isOptionsOpen={false}
        onPress={() => goToDetail(item.id)}
        onPressEdit={() => goToEdit(item.id)}
        onToggleStatus={() => toggleCourtStatus(item.id)}
        onPressOptions={() => {}}
        onPressSchedule={() => handleSchedule(item.id)}
        onPressReservations={() => goToReservations(item.id)}
        onRequestCloseOptions={() => {}}
      />
    ),
    [goToDetail, goToEdit, handleSchedule, toggleCourtStatus],
  );

  const renderHeader = useCallback(
    () => (
      <View style={styles.listHeader}>
        <CreateCourtCTA onPress={goToNew} />
        <CourtsStats
          total={stats.total}
          active={stats.active}
          inactive={stats.inactive}
        />
        <View style={styles.headerSpacer} />
      </View>
    ),
    [goToNew, stats],
  );

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>🏟️</Text>
        <Text style={styles.emptyTitle}>No tienes canchas</Text>
        <Text style={styles.emptyDescription}>
          Crea tu primera cancha para comenzar a recibir reservas
        </Text>
        <Pressable onPress={goToNew} style={styles.emptyButton}>
          <Text style={styles.emptyButtonText}>Crear cancha</Text>
        </Pressable>
      </View>
    ),
    [goToNew],
  );

  const renderSeparator = useCallback(
    () => <View style={styles.itemSeparator} />,
    [],
  );

  // Loading state
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Cargando canchas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={courts}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ItemSeparatorComponent={renderSeparator}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        onRefresh={refetch}
        refreshing={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.screen.horizontal,
    paddingVertical: spacing[4],
  },
  listHeader: {
    marginBottom: spacing[2],
  },
  headerSpacer: {
    height: spacing[1],
  },
  itemSeparator: {
    height: spacing[3],
  },

  // Center State (Loading)
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing[4],
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[3],
  },

  // Empty State Styles
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[6],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing[4],
  },
  emptyTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  emptyDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
    marginBottom: spacing[6],
  },
  emptyButton: {
    backgroundColor: colors.brand.primary,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    borderRadius: 8,
  },
  emptyButtonText: {
    ...typography.variants.button,
    color: colors.light.background.primary,
    fontWeight: "600",
  },
});
