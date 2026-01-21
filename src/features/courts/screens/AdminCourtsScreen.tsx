/**
 * Admin Courts Screen
 * Pantalla de gestión de canchas para administradores
 */

import React, { useCallback, useMemo, useState } from "react";
import { View, FlatList, Pressable, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import {
  CreateCourtCTA,
  CourtsStats,
  CourtCard,
} from "../components/CourtsComponents";
import { mockCourts } from "../constants/mockData";
import type { Court } from "../types";

export default function AdminCourtsScreen() {
  const router = useRouter();
  const [selectedCourtId, setSelectedCourtId] = useState<number | null>(null);

  // Mock data - En producción vendría del backend o store
  const courts = mockCourts as Court[];

  // Calculate stats
  const stats = useMemo(() => {
    const total = courts.length;
    const active = courts.filter((c) => c.active === "SI").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [courts]);

  // Handlers
  const toggleCourtStatus = useCallback((courtId: number) => {
    console.log("Toggle court status:", courtId);
    // TODO: Implementar lógica de activación/desactivación
  }, []);

  const openOptions = useCallback((courtId: number) => {
    setSelectedCourtId((prev) => (prev === courtId ? null : courtId));
  }, []);

  const closeOptions = useCallback(() => setSelectedCourtId(null), []);

  const goToNew = useCallback(() => {
    router.push("/courts/create");
  }, [router]);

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

  const handleSchedule = useCallback((courtId: number) => {
    console.log("TODO: Navigate to schedule route for court:", courtId);
    // TODO: Implementar ruta de horarios
  }, []);

  const handleDelete = useCallback((courtId: number) => {
    console.log("Delete court:", courtId);
    // TODO: Implementar lógica de eliminación
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Court }) => (
      <CourtCard
        court={item}
        isOptionsOpen={selectedCourtId === item.id}
        onPress={() => goToDetail(item.id)}
        onPressEdit={() => goToEdit(item.id)}
        onToggleStatus={() => toggleCourtStatus(item.id)}
        onPressOptions={() => openOptions(item.id)}
        onPressSchedule={() => handleSchedule(item.id)}
        onPressDetails={() => goToDetail(item.id)}
        onPressDelete={() => handleDelete(item.id)}
        onRequestCloseOptions={closeOptions}
      />
    ),
    [
      closeOptions,
      goToDetail,
      goToEdit,
      handleDelete,
      handleSchedule,
      openOptions,
      selectedCourtId,
      toggleCourtStatus,
    ],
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

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Overlay for closing options menu */}
      {selectedCourtId !== null && (
        <Pressable style={styles.overlay} onPress={closeOptions} />
      )}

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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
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
