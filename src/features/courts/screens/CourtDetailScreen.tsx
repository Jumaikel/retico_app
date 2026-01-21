/**
 * Court Detail Screen
 * Pantalla de detalle de una cancha con información completa y reserva
 */

import React, { useMemo, useState } from "react";
import { View, ScrollView, StyleSheet, Text, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import {
  CourtImageCarousel,
  CourtInfoBlock,
  CourtPriceCard,
  DateSelector,
  TimeSlotsGrid,
  NeedsRivalCard,
  AmenitiesGrid,
  ReviewsPreview,
  BottomReserveBar,
} from "../components/CourtsDetailComponents";
import {
  mockCourtById,
  mockCourtImagesByCourtId,
  mockRatingsByCourtId,
  mockTimeSlots,
} from "../constants/courtDetailMocks";
import { computeRating } from "../utils/rating";
import { toISODate } from "../utils/date";

export default function CourtDetailScreen() {
  const router = useRouter();
  const { courtId } = useLocalSearchParams<{ courtId?: string }>();
  const id = Number(courtId);

  // Mock data - En producción vendría del backend o store
  const court = mockCourtById[id];
  const images = mockCourtImagesByCourtId[id] ?? [];

  const { avg, count } = useMemo(() => {
    const ratings = mockRatingsByCourtId[id] ?? [];
    return computeRating(ratings);
  }, [id]);

  // State
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [selectedTime, setSelectedTime] = useState("");
  const [needsRival, setNeedsRival] = useState(false);

  // Handlers
  const handleReserve = () => {
    if (!selectedTime) {
      Alert.alert(
        "Selecciona un horario",
        "Por favor selecciona un horario disponible.",
      );
      return;
    }

    // TODO: Implementar lógica de reserva
    console.log("Reservar:", {
      courtId: id,
      date: selectedDate,
      time: selectedTime,
      needsRival,
    });

    Alert.alert(
      "Reserva solicitada",
      `Cancha: ${court?.name}\nFecha: ${selectedDate}\nHora: ${selectedTime}`,
      [{ text: "OK", onPress: () => router.back() }],
    );
  };

  const handleShare = () => {
    console.log("Compartir cancha:", id);
    // TODO: Implementar lógica de compartir
  };

  const handleToggleFavorite = () => {
    console.log("Toggle favorito:", id);
    // TODO: Implementar lógica de favoritos
  };

  const handleSeeAllReviews = () => {
    console.log("Ver todas las reseñas:", id);
    // TODO: Navegar a pantalla de reseñas
  };

  // Not found state
  if (!court) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundEmoji}>🏟️</Text>
          <Text style={styles.notFoundTitle}>Cancha no encontrada</Text>
          <Text style={styles.notFoundDescription}>
            La cancha que buscas no existe o ha sido eliminada
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <CourtImageCarousel
          images={images}
          onShare={handleShare}
          onToggleFavorite={handleToggleFavorite}
        />

        <View style={styles.contentContainer}>
          <CourtInfoBlock
            name={court.name}
            address={court.address}
            ratingAvg={avg || court.reputation || 0}
            ratingCount={count}
            showNeedsRivalBadge={false}
          />

          <CourtPriceCard pricePerHour={court.pricePerHour} />

          <DateSelector
            selectedISO={selectedDate}
            onSelect={setSelectedDate}
            daysAhead={10}
          />

          <TimeSlotsGrid
            slots={mockTimeSlots}
            selectedTime={selectedTime}
            onSelect={setSelectedTime}
          />

          <NeedsRivalCard
            value={needsRival}
            onToggle={() => setNeedsRival((p) => !p)}
          />

          <AmenitiesGrid />

          <ReviewsPreview onSeeAll={handleSeeAllReviews} />
        </View>
      </ScrollView>

      <BottomReserveBar
        pricePerHour={court.pricePerHour}
        disabled={!selectedTime}
        onReserve={handleReserve}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Space for bottom bar
  },
  contentContainer: {
    padding: spacing[4],
    gap: spacing[4],
  },

  // Not Found State
  notFoundContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[6],
  },
  notFoundEmoji: {
    fontSize: 64,
    marginBottom: spacing[4],
  },
  notFoundTitle: {
    ...typography.variants.h2,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    textAlign: "center",
  },
  notFoundDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
});
