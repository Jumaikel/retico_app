/**
 * NewReservationFiltersScreen
 * Paso 1: Filtros de búsqueda para nueva reserva
 */

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, DollarSign, MapPin, Users } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SportSelector } from "@/components/ui/SportSelector";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { useNewReservationFlow } from "../hooks/useNewReservationFlow";
import {
  ProgressSteps,
  OpponentCheckbox,
} from "../components/PlayerReservationComponents";

export function NewReservationFiltersScreen() {
  const router = useRouter();
  const {
    filters,
    sports,
    isLoadingSports,
    loadSports,
    setFilters,
    searchCourts,
    isLoadingCourts,
  } = useNewReservationFlow();

  const [formValid, setFormValid] = useState(false);

  useEffect(() => {
    loadSports();
  }, [loadSports]);

  useEffect(() => {
    // Validar formulario
    const isValid = Boolean(filters.sportId && filters.date);
    setFormValid(isValid);
  }, [filters]);

  const handleSearch = async () => {
    const hasResults = await searchCourts();
    if (hasResults) {
      router.push("/new-reservation/courts");
    }
  };

  const handleNeedsOpponentToggle = () => {
    const newValue = !filters.needsOpponent;
    setFilters({
      ...filters,
      needsOpponent: newValue,
      missingPlayers: newValue ? filters.missingPlayers : 0,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Nueva Reserva</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Progress */}
      <ProgressSteps currentStep={1} totalSteps={3} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.stepTitle}>¿Qué quieres jugar?</Text>
        <Text style={styles.stepDescription}>
          Completa los filtros para encontrar canchas disponibles
        </Text>

        {/* Sport Selection */}
        {isLoadingSports ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={colors.brand.primary} />
          </View>
        ) : (
          <SportSelector
            sports={sports}
            selectedSportId={filters.sportId}
            onSelect={(sportId) => {
              const sport = sports.find((s) => s.id === sportId);
              setFilters({
                ...filters,
                sportId,
                sportName: sport?.name || "",
              });
            }}
            required
          />
        )}

        {/* Date */}
        <DatePickerField
          label="Fecha"
          required
          value={filters.date}
          onChange={(date) => setFilters({ ...filters, date })}
        />

        {/* Zone */}
        <Input
          label="Zona"
          value={filters.zone || ""}
          onChangeText={(zone) => setFilters({ ...filters, zone })}
          placeholder="Todas las zonas"
          left={<MapPin size={20} color={colors.light.text.tertiary} />}
        />

        {/* Max Price */}
        <Input
          label="Precio máximo por hora (₡)"
          value={filters.maxPricePerHour?.toString() || ""}
          onChangeText={(price) => {
            const numPrice = price
              ? parseInt(price.replace(/\D/g, ""))
              : undefined;
            setFilters({ ...filters, maxPricePerHour: numPrice });
          }}
          placeholder="Ejemplo: 15000"
          keyboardType="numeric"
          left={<DollarSign size={20} color={colors.light.text.tertiary} />}
        />

        {/* Needs Opponent */}
        <OpponentCheckbox
          checked={filters.needsOpponent || false}
          onToggle={handleNeedsOpponentToggle}
        />

        {/* Missing Players */}
        {filters.needsOpponent && (
          <Input
            label="¿Cuántos jugadores te faltan?"
            value={
              filters.missingPlayers ? filters.missingPlayers.toString() : ""
            }
            onChangeText={(count) => {
              const numCount = count ? parseInt(count.replace(/\D/g, "")) : 0;
              setFilters({ ...filters, missingPlayers: numCount });
            }}
            placeholder="Número de jugadores"
            keyboardType="numeric"
            left={<Users size={20} color={colors.light.text.tertiary} />}
          />
        )}

        {/* Search Button */}
        <View style={styles.buttonContainer}>
          <Button
            onPress={handleSearch}
            disabled={!formValid || isLoadingCourts}
          >
            {isLoadingCourts ? "Buscando..." : "Buscar Canchas"}
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  backButton: {
    padding: spacing[2],
    marginLeft: -spacing[2],
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },
  stepTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  stepDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginBottom: spacing[6],
  },
  loaderContainer: {
    paddingVertical: spacing[4],
    alignItems: "center",
  },
  buttonContainer: {
    marginTop: spacing[6],
  },
});
