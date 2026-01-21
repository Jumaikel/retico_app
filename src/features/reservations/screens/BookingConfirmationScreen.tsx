/**
 * BookingConfirmationScreen
 * Paso 3: Confirmación y pago de reserva
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  CreditCard,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useNewReservationFlow } from "../hooks/useNewReservationFlow";
import {
  ProgressSteps,
  ReservationInfoRow,
} from "../components/PlayerReservationComponents";

export function BookingConfirmationScreen() {
  const router = useRouter();
  const {
    bookingSummary,
    confirmReservation,
    isCreatingReservation,
    resetFlow,
  } = useNewReservationFlow();

  if (!bookingSummary) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            No hay información de reserva disponible
          </Text>
          <Button onPress={() => router.replace("/new-reservation/filters")}>
            Volver a Inicio
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const handleConfirm = async () => {
    try {
      const result = await confirmReservation();
      if (result) {
        Alert.alert(
          "¡Reserva Confirmada!",
          `Tu código de reserva es: ${result.id}`,
          [
            {
              text: "Ver Mis Reservas",
              onPress: () => {
                resetFlow();
                router.replace("/(app)/(player-tabs)/reservations");
              },
            },
          ],
        );
      }
    } catch (error) {
      Alert.alert(
        "Error",
        "No se pudo completar la reserva. Intenta nuevamente.",
        [{ text: "OK" }],
      );
    }
  };

  const formattedDate = bookingSummary.date
    ? new Date(bookingSummary.date).toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const formattedPrice = new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    minimumFractionDigits: 0,
  }).format(bookingSummary.totalPrice);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Confirmar Reserva</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Progress */}
      <ProgressSteps currentStep={3} totalSteps={3} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.stepTitle}>Resumen de tu reserva</Text>
        <Text style={styles.stepDescription}>
          Revisa los detalles antes de confirmar
        </Text>

        {/* Court Info */}
        <Card style={styles.infoCard}>
          <Text style={styles.courtName}>{bookingSummary.courtName}</Text>
          <Text style={styles.sportName}>{bookingSummary.sportName}</Text>

          <View style={styles.divider} />

          <View style={styles.infoRows}>
            <ReservationInfoRow
              icon={<Calendar size={20} color={colors.brand.primary} />}
              label="Fecha"
              value={formattedDate}
            />
            <View style={styles.infoRowSpacer} />
            <ReservationInfoRow
              icon={<Clock size={20} color={colors.brand.primary} />}
              label="Horario"
              value={`${bookingSummary.startTime} - ${bookingSummary.endTime}`}
            />
            {bookingSummary.courtLocation && (
              <>
                <View style={styles.infoRowSpacer} />
                <ReservationInfoRow
                  icon={<MapPin size={20} color={colors.brand.primary} />}
                  label="Ubicación"
                  value={bookingSummary.courtLocation}
                />
              </>
            )}
          </View>
        </Card>

        {/* Opponent Info */}
        {bookingSummary.needsOpponent && (
          <Card style={styles.opponentCard}>
            <Text style={styles.opponentTitle}>Buscando contrincante</Text>
            <Text style={styles.opponentDescription}>
              Tu reserva será visible para otros jugadores que busquen partido
            </Text>
          </Card>
        )}

        {/* Price Breakdown */}
        <Card style={styles.priceCard}>
          <Text style={styles.priceCardTitle}>Desglose de Precio</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>
              Precio por hora ({bookingSummary.pricePerHour.toLocaleString()} ₡)
            </Text>
            <Text style={styles.priceValue}>
              {new Intl.NumberFormat("es-CR", {
                style: "currency",
                currency: "CRC",
                minimumFractionDigits: 0,
              }).format(bookingSummary.pricePerHour)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total a Pagar</Text>
            <Text style={styles.totalValue}>{formattedPrice}</Text>
          </View>
        </Card>

        {/* Payment Method */}
        <Card style={styles.paymentCard}>
          <Text style={styles.paymentTitle}>Método de Pago</Text>
          <View style={styles.paymentMethod}>
            <CreditCard size={20} color={colors.brand.primary} />
            <Text style={styles.paymentMethodText}>
              Tarjeta de Crédito/Débito
            </Text>
          </View>
          <Text style={styles.paymentNote}>
            El pago se procesará al confirmar la reserva
          </Text>
        </Card>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button onPress={handleConfirm} disabled={isCreatingReservation}>
            {isCreatingReservation ? (
              <ActivityIndicator color="***REMOVED***ffffff" />
            ) : (
              "Confirmar y Pagar"
            )}
          </Button>

          <Button
            variant="outline"
            onPress={() => router.back()}
            disabled={isCreatingReservation}
          >
            Volver
          </Button>
        </View>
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
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
    gap: spacing[4],
  },
  errorText: {
    ...typography.variants.body,
    color: colors.semantic.error.main,
    textAlign: "center",
  },
  infoCard: {
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  courtName: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  sportName: {
    fontSize: typography.fontSize.sm,
    color: colors.brand.primary,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[4],
  },
  infoRows: {
    gap: spacing[1],
  },
  infoRowSpacer: {
    height: spacing[3],
  },
  opponentCard: {
    padding: spacing[4],
    marginBottom: spacing[4],
    backgroundColor: colors.semantic.info.bg,
    borderColor: colors.semantic.info.light,
    borderWidth: 1,
  },
  opponentTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[2],
  },
  opponentDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  priceCard: {
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  priceCardTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[2],
  },
  priceLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  priceValue: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  totalValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  paymentCard: {
    padding: spacing[4],
    marginBottom: spacing[6],
  },
  paymentTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
  },
  paymentMethod: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    marginBottom: spacing[2],
  },
  paymentMethodText: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.primary,
  },
  paymentNote: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
    fontStyle: "italic",
  },
  buttonContainer: {
    gap: spacing[3],
  },
});
