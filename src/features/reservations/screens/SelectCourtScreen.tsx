/**
 * SelectCourtScreen
 * Pantalla de selección de cancha con vista Lista/Mapa
 * Incluye búsqueda, filtro de radio y deporte
 */

import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Search,
  MapPin,
  List,
  Map,
  DollarSign,
  ChevronRight,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { useSearchCourts, useSports } from "@/features/courts/hooks/useCourts";
import { useCreateReservationStore } from "@/features/reservations/store/createReservationStore";
import type { CourtWithDistance } from "@/features/courts/services/courts.service";

// ============================================================================
// Types
// ============================================================================

type ViewMode = "list" | "map";
type RadiusOption = 2 | 5 | 10 | 20;

const RADIUS_OPTIONS: RadiusOption[] = [2, 5, 10, 20];

// ============================================================================
// Sub-Components
// ============================================================================

interface CourtCardProps {
  court: CourtWithDistance;
  onSelect: (court: CourtWithDistance) => void;
  isSelected: boolean;
}

function CourtCard({ court, onSelect, isSelected }: CourtCardProps) {
  return (
    <Pressable
      style={[styles.courtCard, isSelected && styles.courtCardSelected]}
      onPress={() => onSelect(court)}
    >
      <View style={styles.courtInfo}>
        <Text style={styles.courtName} numberOfLines={1}>
          {court.name}
        </Text>

        <View style={styles.courtMeta}>
          <MapPin size={14} color={colors.light.text.tertiary} />
          <Text style={styles.courtAddress} numberOfLines={1}>
            {court.address}
          </Text>
        </View>

        {court.distance !== undefined && (
          <Text style={styles.courtDistance}>
            {court.distance < 1
              ? `${Math.round(court.distance * 1000)} m`
              : `${court.distance.toFixed(1)} km`}
          </Text>
        )}
      </View>

      <View style={styles.courtRight}>
        <View style={styles.priceTag}>
          <DollarSign size={14} color={colors.brand.primary} />
          <Text style={styles.priceText}>
            ₡{court.pricePerHour.toLocaleString()}
          </Text>
        </View>

        {court.sportName && (
          <Text style={styles.sportLabel}>{court.sportName}</Text>
        )}

        <ChevronRight size={20} color={colors.light.text.tertiary} />
      </View>
    </Pressable>
  );
}

interface ViewToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

function ViewToggle({ mode, onChange }: ViewToggleProps) {
  return (
    <View style={styles.viewToggle}>
      <Pressable
        style={[styles.toggleBtn, mode === "list" && styles.toggleBtnActive]}
        onPress={() => onChange("list")}
      >
        <List
          size={18}
          color={
            mode === "list" ? colors.brand.primary : colors.light.text.tertiary
          }
        />
        <Text
          style={[
            styles.toggleText,
            mode === "list" && styles.toggleTextActive,
          ]}
        >
          Lista
        </Text>
      </Pressable>

      <Pressable
        style={[styles.toggleBtn, mode === "map" && styles.toggleBtnActive]}
        onPress={() => onChange("map")}
      >
        <Map
          size={18}
          color={
            mode === "map" ? colors.brand.primary : colors.light.text.tertiary
          }
        />
        <Text
          style={[styles.toggleText, mode === "map" && styles.toggleTextActive]}
        >
          Mapa
        </Text>
      </Pressable>
    </View>
  );
}

interface RadiusFilterProps {
  selected: RadiusOption | null;
  onChange: (radius: RadiusOption | null) => void;
}

function RadiusFilter({ selected, onChange }: RadiusFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.radiusContainer}
    >
      {RADIUS_OPTIONS.map((radius) => (
        <Pressable
          key={radius}
          style={[
            styles.radiusChip,
            selected === radius && styles.radiusChipActive,
          ]}
          onPress={() => onChange(selected === radius ? null : radius)}
        >
          <Text
            style={[
              styles.radiusText,
              selected === radius && styles.radiusTextActive,
            ]}
          >
            {radius} km
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

interface SportFilterProps {
  sports: { id: number; name: string }[];
  selected: number | null;
  onChange: (sportId: number | null) => void;
}

function SportFilter({ sports, selected, onChange }: SportFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.sportFilterContainer}
    >
      <Pressable
        style={[styles.sportChip, !selected && styles.sportChipActive]}
        onPress={() => onChange(null)}
      >
        <Text style={[styles.sportText, !selected && styles.sportTextActive]}>
          Todos
        </Text>
      </Pressable>

      {sports.map((sport) => (
        <Pressable
          key={sport.id}
          style={[
            styles.sportChip,
            selected === sport.id && styles.sportChipActive,
          ]}
          onPress={() => onChange(selected === sport.id ? null : sport.id)}
        >
          <Text
            style={[
              styles.sportText,
              selected === sport.id && styles.sportTextActive,
            ]}
          >
            {sport.name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

// ============================================================================
// Main Screen
// ============================================================================

export function SelectCourtScreen() {
  const router = useRouter();

  // Store
  const setSelectedCourt = useCreateReservationStore((s) => s.setSelectedCourt);
  const setSelectedSport = useCreateReservationStore((s) => s.setSelectedSport);
  const selectedCourt = useCreateReservationStore((s) => s.selectedCourt);
  const nextStep = useCreateReservationStore((s) => s.nextStep);

  // Local state
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [radiusKm, setRadiusKm] = useState<RadiusOption | null>(null);
  const [selectedSportId, setSelectedSportId] = useState<number | null>(null);

  // TODO: Get user location from device
  const userLocation = {
    lat: 9.9281, // San José, Costa Rica
    lng: -84.0907,
  };

  // Queries
  const { data: sports = [], isLoading: isLoadingSports } = useSports();

  const searchParams = useMemo(
    () => ({
      query: searchQuery || undefined,
      sportId: selectedSportId ?? undefined,
      radiusKm: radiusKm ?? undefined,
      userLat: userLocation.lat,
      userLng: userLocation.lng,
    }),
    [
      searchQuery,
      selectedSportId,
      radiusKm,
      userLocation.lat,
      userLocation.lng,
    ],
  );

  const { data: courts = [], isLoading: isLoadingCourts } =
    useSearchCourts(searchParams);

  // Handlers
  const handleCourtSelect = useCallback(
    (court: CourtWithDistance) => {
      setSelectedCourt(court);
      // Also set sport from the selected court
      const sport = sports.find((s) => s.id === court.sportId);
      if (sport) {
        setSelectedSport(sport);
      }
    },
    [setSelectedCourt, setSelectedSport, sports],
  );

  const handleContinue = useCallback(() => {
    if (selectedCourt) {
      nextStep();
      router.push("/reservations/select-date");
    }
  }, [selectedCourt, nextStep, router]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  // Render
  const renderCourtItem = useCallback(
    ({ item }: { item: CourtWithDistance }) => (
      <CourtCard
        court={item}
        onSelect={handleCourtSelect}
        isSelected={selectedCourt?.id === item.id}
      />
    ),
    [handleCourtSelect, selectedCourt?.id],
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <MapPin size={48} color={colors.light.text.tertiary} />
      <Text style={styles.emptyTitle}>No se encontraron canchas</Text>
      <Text style={styles.emptySubtitle}>
        Intenta ajustar los filtros o buscar en otra zona
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Seleccionar Cancha</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInput}>
          <Search size={20} color={colors.light.text.tertiary} />
          <TextInput
            style={styles.searchTextInput}
            placeholder="Buscar por nombre o dirección..."
            placeholderTextColor={colors.light.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersSection}>
        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Distancia:</Text>
          <RadiusFilter selected={radiusKm} onChange={setRadiusKm} />
        </View>

        {!isLoadingSports && sports.length > 0 && (
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Deporte:</Text>
            <SportFilter
              sports={sports}
              selected={selectedSportId}
              onChange={setSelectedSportId}
            />
          </View>
        )}
      </View>

      {/* View Toggle */}
      <View style={styles.toggleContainer}>
        <ViewToggle mode={viewMode} onChange={setViewMode} />
        <Text style={styles.resultsCount}>
          {courts.length} cancha{courts.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* Content */}
      {viewMode === "list" ? (
        isLoadingCourts ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
            <Text style={styles.loadingText}>Buscando canchas...</Text>
          </View>
        ) : (
          <FlatList
            data={courts}
            renderItem={renderCourtItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={renderEmptyList}
            showsVerticalScrollIndicator={false}
          />
        )
      ) : (
        <View style={styles.mapContainer}>
          <View style={styles.mapPlaceholder}>
            <Map size={48} color={colors.light.text.tertiary} />
            <Text style={styles.mapPlaceholderText}>
              Vista de mapa próximamente
            </Text>
            <Text style={styles.mapPlaceholderSubtext}>
              Por ahora, usa la vista de lista para seleccionar una cancha
            </Text>
          </View>
        </View>
      )}

      {/* Bottom CTA */}
      {selectedCourt && (
        <View style={styles.bottomCTA}>
          <View style={styles.selectedCourtInfo}>
            <Text style={styles.selectedLabel}>Seleccionada:</Text>
            <Text style={styles.selectedName} numberOfLines={1}>
              {selectedCourt.name}
            </Text>
          </View>
          <Button onPress={handleContinue}>Continuar</Button>
        </View>
      )}
    </SafeAreaView>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
  },

  // Search
  searchContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  searchInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    gap: spacing[2],
  },
  searchTextInput: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.light.text.primary,
  },

  // Filters
  filtersSection: {
    paddingBottom: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    marginBottom: spacing[2],
  },
  filterLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginRight: spacing[2],
    minWidth: 70,
  },

  // Radius filter
  radiusContainer: {
    flexDirection: "row",
    gap: spacing[2],
  },
  radiusChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: spacing[4],
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  radiusChipActive: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  radiusText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  radiusTextActive: {
    color: colors.light.text.onPrimary,
    fontWeight: typography.fontWeight.medium as any,
  },

  // Sport filter
  sportFilterContainer: {
    flexDirection: "row",
    gap: spacing[2],
    paddingRight: spacing[4],
  },
  sportChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: spacing[4],
    backgroundColor: colors.light.background.secondary,
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  sportChipActive: {
    backgroundColor: colors.brand.primaryLight,
    borderColor: colors.brand.primary,
  },
  sportText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  sportTextActive: {
    color: colors.brand.primaryDark,
    fontWeight: typography.fontWeight.medium as any,
  },

  // View toggle
  toggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  viewToggle: {
    flexDirection: "row",
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing[2],
    padding: spacing[1],
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing[1.5],
    gap: spacing[1],
  },
  toggleBtnActive: {
    backgroundColor: colors.light.background.primary,
  },
  toggleText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
  },
  toggleTextActive: {
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.medium as any,
  },
  resultsCount: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
  },

  // List
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[32],
  },

  // Court card
  courtCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[3],
    padding: spacing[4],
    marginBottom: spacing[3],
    borderWidth: 1,
    borderColor: colors.light.border.light,
    shadowColor: "***REMOVED***000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  courtCardSelected: {
    borderColor: colors.brand.primary,
    borderWidth: 2,
    backgroundColor: colors.brand.primaryLight + "10",
  },
  courtInfo: {
    flex: 1,
    marginRight: spacing[3],
  },
  courtName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  courtMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    marginBottom: spacing[1],
  },
  courtAddress: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
    flex: 1,
  },
  courtDistance: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: typography.fontWeight.medium as any,
  },
  courtRight: {
    alignItems: "flex-end",
    gap: spacing[1],
  },
  priceTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[0.5],
  },
  priceText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.brand.primary,
  },
  sportLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
    backgroundColor: colors.light.background.secondary,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[0.5],
    borderRadius: spacing[1],
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[8],
  },
  emptyTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  emptySubtitle: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.fontSize.base,
    color: colors.light.text.secondary,
  },

  // Map placeholder
  mapContainer: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[8],
    backgroundColor: colors.light.background.secondary,
  },
  mapPlaceholderText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.secondary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  mapPlaceholderSubtext: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },

  // Bottom CTA
  bottomCTA: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.light.background.primary,
    padding: spacing[4],
    paddingBottom: spacing[8],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
    shadowColor: "***REMOVED***000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  selectedCourtInfo: {
    flex: 1,
    marginRight: spacing[4],
  },
  selectedLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
  },
  selectedName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
  },
});

export default SelectCourtScreen;
