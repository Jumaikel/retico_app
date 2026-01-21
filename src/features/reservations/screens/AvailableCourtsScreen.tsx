/**
 * AvailableCourtsScreen
 * Paso 2: Selección de cancha y horario
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, MapPin, Star } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TimeSlotSelector } from "@/components/ui/TimeSlotSelector";
import { useNewReservationFlow } from "../hooks/useNewReservationFlow";
import { ProgressSteps } from "../components/PlayerReservationComponents";

export function AvailableCourtsScreen() {
  const router = useRouter();
  const {
    availableCourts,
    selectedCourtId,
    selectCourt,
    selectTimeSlot,
    isLoadingCourts,
  } = useNewReservationFlow();

  const [selectedSlot, setSelectedSlot] = React.useState<{
    start: string;
    end: string;
  }>();

  const selectedCourt = availableCourts.find((c) => c.id === selectedCourtId);

  const handleSlotSelect = (slot: { start: string; end: string }) => {
    setSelectedSlot(slot);
    selectTimeSlot(slot.start, slot.end);
  };

  const handleContinue = () => {
    if (selectedSlot && selectedCourtId) {
      router.push("/new-reservation/confirm");
    }
  };

  if (isLoadingCourts) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={styles.loaderText}>Buscando canchas disponibles...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (availableCourts.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.light.text.primary} />
          </Pressable>
          <Text style={styles.headerTitle}>Canchas Disponibles</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            No se encontraron canchas disponibles
          </Text>
          <Text style={styles.emptyDescription}>
            Intenta modificar tus filtros de búsqueda
          </Text>
          <Button onPress={() => router.back()}>Modificar Filtros</Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {selectedCourtId ? "Selecciona Horario" : "Canchas Disponibles"}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Progress */}
      <ProgressSteps currentStep={2} totalSteps={3} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!selectedCourtId ? (
          <>
            <Text style={styles.stepTitle}>
              {availableCourts.length}{" "}
              {availableCourts.length === 1
                ? "cancha encontrada"
                : "canchas encontradas"}
            </Text>
            <Text style={styles.stepDescription}>
              Selecciona una cancha para ver horarios disponibles
            </Text>

            <View style={styles.courtsContainer}>
              {availableCourts.map((court) => (
                <Pressable key={court.id} onPress={() => selectCourt(court.id)}>
                  <Card style={styles.courtCard}>
                    {court.imageUrl && (
                      <Image
                        source={{ uri: court.imageUrl }}
                        style={styles.courtImage}
                      />
                    )}
                    <View style={styles.courtInfo}>
                      <View style={styles.courtHeader}>
                        <Text style={styles.courtName}>{court.name}</Text>
                        {court.rating && (
                          <View style={styles.ratingContainer}>
                            <Star size={14} color="***REMOVED***fbbf24" fill="***REMOVED***fbbf24" />
                            <Text style={styles.ratingText}>
                              {court.rating.toFixed(1)}
                            </Text>
                          </View>
                        )}
                      </View>

                      <Text style={styles.sportName}>{court.sportName}</Text>

                      <View style={styles.courtFooter}>
                        <View style={styles.locationContainer}>
                          <MapPin
                            size={14}
                            color={colors.light.text.tertiary}
                          />
                          <Text style={styles.locationText}>
                            {court.location}
                          </Text>
                        </View>
                        <Text style={styles.priceText}>
                          {new Intl.NumberFormat("es-CR", {
                            style: "currency",
                            currency: "CRC",
                            minimumFractionDigits: 0,
                          }).format(court.pricePerHour)}
                          /h
                        </Text>
                      </View>
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <>
            {selectedCourt && (
              <>
                <Text style={styles.stepTitle}>{selectedCourt.name}</Text>
                <Text style={styles.stepDescription}>
                  Selecciona un horario para continuar
                </Text>

                <Card style={styles.selectedCourtCard}>
                  <Text style={styles.selectedCourtSport}>
                    {selectedCourt.sportName}
                  </Text>
                  <Text style={styles.selectedCourtPrice}>
                    {new Intl.NumberFormat("es-CR", {
                      style: "currency",
                      currency: "CRC",
                      minimumFractionDigits: 0,
                    }).format(selectedCourt.pricePerHour)}
                    <Text style={styles.selectedCourtPriceLabel}>
                      {" "}
                      por hora
                    </Text>
                  </Text>
                </Card>

                <TimeSlotSelector
                  slots={selectedCourt.availableSlots}
                  selectedSlot={selectedSlot}
                  onSelect={handleSlotSelect}
                />

                <View style={styles.buttonContainer}>
                  <Button
                    variant="outline"
                    onPress={() => selectCourt(undefined as any)}
                  >
                    Cambiar Cancha
                  </Button>
                  <Button onPress={handleContinue} disabled={!selectedSlot}>
                    Continuar
                  </Button>
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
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
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
  },
  loaderText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    marginTop: spacing[4],
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
    gap: spacing[4],
  },
  emptyTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    textAlign: "center",
  },
  emptyDescription: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  courtsContainer: {
    gap: spacing[3],
  },
  courtCard: {
    padding: 0,
    overflow: "hidden",
  },
  courtImage: {
    width: "100%",
    height: 160,
    backgroundColor: colors.light.surface.secondary,
  },
  courtInfo: {
    padding: spacing[4],
  },
  courtHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing[1],
  },
  courtName: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    flex: 1,
    marginRight: spacing[2],
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  ratingText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  sportName: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: "600",
    marginBottom: spacing[3],
  },
  courtFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    flex: 1,
  },
  locationText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  priceText: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  selectedCourtCard: {
    padding: spacing[4],
    marginBottom: spacing[6],
    backgroundColor: colors.brand.primaryLight,
    borderColor: colors.brand.primary,
    borderWidth: 1,
  },
  selectedCourtSport: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.dark,
    marginBottom: spacing[1],
  },
  selectedCourtPrice: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  selectedCourtPriceLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: "400",
    color: colors.light.text.secondary,
  },
  buttonContainer: {
    marginTop: spacing[6],
    gap: spacing[3],
  },
});
