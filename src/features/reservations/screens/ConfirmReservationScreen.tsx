/**
 * ConfirmReservationScreen
 * Paso 5: Confirmación y creación de reserva
 */

import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Users,
  DollarSign,
  CheckCircle,
  Info,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { useCreateReservationStore } from "@/features/reservations/store/createReservationStore";
import {
  useCreateReservation,
  useBuildCreateParams,
} from "@/features/reservations/hooks/useCreateReservation";
import { useAuthStore } from "@/store/authStore";

// ============================================================================
// Helpers
// ============================================================================

function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("es-CR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ============================================================================
// Sub-Components
// ============================================================================

interface SummaryRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}

function SummaryRow({ icon, label, value, highlight }: SummaryRowProps) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryIcon}>{icon}</View>
      <View style={styles.summaryContent}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text
          style={[styles.summaryValue, highlight && styles.summaryValueHighlight]}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

// ============================================================================
// Main Screen
// ============================================================================

export function ConfirmReservationScreen() {
  const router = useRouter();
  
  // Auth
  const user = useAuthStore((s) => s.user);
  const playerId = user?.id ?? 0;
  
  // Store
  const selectedCourt = useCreateReservationStore((s) => s.selectedCourt);
  const selectedSport = useCreateReservationStore((s) => s.selectedSport);
  const selectedDate = useCreateReservationStore((s) => s.selectedDate);
  const selectedTimeSlot = useCreateReservationStore((s) => s.selectedTimeSlot);
  const needsOpponent = useCreateReservationStore((s) => s.needsOpponent);
  const missingPlayersCount = useCreateReservationStore((s) => s.missingPlayersCount);
  const opponentComment = useCreateReservationStore((s) => s.opponentComment);
  const prevStep = useCreateReservationStore((s) => s.prevStep);
  const resetFlow = useCreateReservationStore((s) => s.resetFlow);
  
  // Mutation
  const createReservation = useCreateReservation();
  const createParams = useBuildCreateParams(playerId);
  
  // Calculate price (1 hour)
  const totalPrice = selectedCourt?.pricePerHour ?? 0;
  
  // Handlers
  const handleConfirm = useCallback(async () => {
    if (!createParams) {
      Alert.alert("Error", "Faltan datos para crear la reserva");
      return;
    }
    
    try {
      await createReservation.mutateAsync(createParams);
      
      // Success - show confirmation and navigate
      Alert.alert(
        "¡Reserva creada!",
        "Tu reserva ha sido registrada exitosamente. El administrador la revisará pronto.",
        [
          {
            text: "Ver mis reservas",
            onPress: () => {
              resetFlow();
              router.replace("/(player)/(tabs)/bookings");
            },
          },
        ]
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Error al crear la reserva";
      Alert.alert("Error", message);
    }
  }, [createParams, createReservation, resetFlow, router]);
  
  const handleBack = useCallback(() => {
    prevStep();
    router.back();
  }, [prevStep, router]);
  
  const handleCancel = useCallback(() => {
    Alert.alert(
      "¿Cancelar reserva?",
      "Se perderán todos los datos ingresados.",
      [
        { text: "No, continuar", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: () => {
            resetFlow();
            router.replace("/(player)/(tabs)/bookings");
          },
        },
      ]
    );
  }, [resetFlow, router]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.light.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Confirmar Reserva</Text>
        <View style={{ width: 40 }} />
      </View>
      
      {/* Progress indicator */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "100%" }]} />
        </View>
        <Text style={styles.progressText}>Paso 5 de 5</Text>
      </View>
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Success badge */}
        <View style={styles.successBadge}>
          <CheckCircle size={24} color={colors.semantic.success.main} />
          <Text style={styles.successText}>
            ¡Casi listo! Revisa los detalles
          </Text>
        </View>
        
        {/* Reservation summary card */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Resumen de Reserva</Text>
          
          <SummaryRow
            icon={<MapPin size={20} color={colors.brand.primary} />}
            label="Cancha"
            value={selectedCourt?.name ?? "Sin seleccionar"}
          />
          
          <SummaryRow
            icon={
              <View style={styles.sportBadge}>
                <Text style={styles.sportEmoji}>
                  {selectedSport?.name === "Fútbol" ? "⚽" : "🎾"}
                </Text>
              </View>
            }
            label="Deporte"
            value={selectedSport?.name ?? "Sin seleccionar"}
          />
          
          <SummaryRow
            icon={<Calendar size={20} color={colors.brand.primary} />}
            label="Fecha"
            value={selectedDate ? formatFullDate(selectedDate) : "Sin seleccionar"}
          />
          
          <SummaryRow
            icon={<Clock size={20} color={colors.brand.primary} />}
            label="Horario"
            value={
              selectedTimeSlot
                ? `${selectedTimeSlot.start} - ${selectedTimeSlot.end}`
                : "Sin seleccionar"
            }
          />
          
          {needsOpponent && (
            <SummaryRow
              icon={<Users size={20} color={colors.brand.primary} />}
              label="Buscando"
              value={`${missingPlayersCount} jugador${missingPlayersCount !== 1 ? "es" : ""}`}
            />
          )}
          
          <View style={styles.divider} />
          
          <SummaryRow
            icon={<DollarSign size={20} color={colors.semantic.success.main} />}
            label="Total a pagar"
            value={`₡${totalPrice.toLocaleString()}`}
            highlight
          />
        </View>
        
        {/* Opponent comment */}
        {needsOpponent && opponentComment && (
          <View style={styles.commentCard}>
            <Text style={styles.commentLabel}>Mensaje para interesados:</Text>
            <Text style={styles.commentText}>{opponentComment}</Text>
          </View>
        )}
        
        {/* Court location */}
        {selectedCourt && (
          <View style={styles.locationCard}>
            <MapPin size={18} color={colors.light.text.secondary} />
            <Text style={styles.locationText}>{selectedCourt.address}</Text>
          </View>
        )}
        
        {/* Info notice */}
        <View style={styles.infoNotice}>
          <Info size={18} color={colors.brand.primary} />
          <Text style={styles.infoNoticeText}>
            Tu reserva quedará en estado "Pendiente" hasta que el administrador
            la confirme. Recibirás una notificación cuando sea aprobada.
          </Text>
        </View>
      </ScrollView>
      
      {/* Bottom CTAs */}
      <View style={styles.bottomCTA}>
        <Button
          onPress={handleConfirm}
          loading={createReservation.isPending}
          disabled={createReservation.isPending}
        >
          Confirmar Reserva
        </Button>
        <Pressable onPress={handleCancel} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  
  // Header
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
  
  // Progress
  progressContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.light.background.primary,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.light.border.light,
    borderRadius: 2,
    marginBottom: spacing[2],
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.semantic.success.main,
    borderRadius: 2,
  },
  progressText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },
  
  // Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[40],
  },
  
  // Success badge
  successBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    backgroundColor: colors.semantic.success.bg,
    borderRadius: spacing[2],
    marginBottom: spacing[4],
  },
  successText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.semantic.success.dark,
  },
  
  // Summary card
  summaryCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[3],
    padding: spacing[4],
    marginBottom: spacing[4],
    shadowColor: "***REMOVED***000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  
  // Summary row
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing[3],
    gap: spacing[3],
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand.primaryLight + "30",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryContent: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
    marginBottom: spacing[0.5],
  },
  summaryValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.primary,
    textTransform: "capitalize",
  },
  summaryValueHighlight: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold as any,
    color: colors.semantic.success.dark,
  },
  sportBadge: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sportEmoji: {
    fontSize: 16,
  },
  
  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[2],
  },
  
  // Comment card
  commentCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[2],
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  commentLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    marginBottom: spacing[2],
  },
  commentText: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.primary,
    fontStyle: "italic",
  },
  
  // Location card
  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    padding: spacing[3],
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[2],
    marginBottom: spacing[4],
  },
  locationText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  
  // Info notice
  infoNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: spacing[4],
    backgroundColor: colors.brand.primaryLight + "20",
    borderRadius: spacing[2],
    gap: spacing[3],
  },
  infoNoticeText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  
  // Bottom CTA
  bottomCTA: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing[4],
    paddingBottom: spacing[8],
    backgroundColor: colors.light.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: spacing[3],
    marginTop: spacing[2],
  },
  cancelButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.tertiary,
  },
});

export default ConfirmReservationScreen;
