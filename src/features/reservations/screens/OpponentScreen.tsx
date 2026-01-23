/**
 * OpponentScreen
 * Paso 4: Configuración de contrincante/compañeros
 */

import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Users,
  MapPin,
  Calendar,
  Clock,
  MinusCircle,
  PlusCircle,
  UserPlus,
  Info,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { Button } from "@/components/ui/Button";
import { useCreateReservationStore } from "@/features/reservations/store/createReservationStore";

// ============================================================================
// Helpers
// ============================================================================

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("es-CR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// ============================================================================
// Main Screen
// ============================================================================

export function OpponentScreen() {
  const router = useRouter();
  
  // Store
  const selectedCourt = useCreateReservationStore((s) => s.selectedCourt);
  const selectedSport = useCreateReservationStore((s) => s.selectedSport);
  const selectedDate = useCreateReservationStore((s) => s.selectedDate);
  const selectedTimeSlot = useCreateReservationStore((s) => s.selectedTimeSlot);
  const needsOpponent = useCreateReservationStore((s) => s.needsOpponent);
  const missingPlayersCount = useCreateReservationStore((s) => s.missingPlayersCount);
  const opponentComment = useCreateReservationStore((s) => s.opponentComment);
  const setNeedsOpponent = useCreateReservationStore((s) => s.setNeedsOpponent);
  const setMissingPlayersCount = useCreateReservationStore((s) => s.setMissingPlayersCount);
  const setOpponentComment = useCreateReservationStore((s) => s.setOpponentComment);
  const nextStep = useCreateReservationStore((s) => s.nextStep);
  const prevStep = useCreateReservationStore((s) => s.prevStep);
  
  // Handlers
  const handleToggleNeedsOpponent = useCallback(() => {
    const newValue = !needsOpponent;
    setNeedsOpponent(newValue);
    if (!newValue) {
      setMissingPlayersCount(0);
      setOpponentComment("");
    } else {
      setMissingPlayersCount(1);
    }
  }, [needsOpponent, setNeedsOpponent, setMissingPlayersCount, setOpponentComment]);
  
  const handleIncrementPlayers = useCallback(() => {
    if (missingPlayersCount < 10) {
      setMissingPlayersCount(missingPlayersCount + 1);
    }
  }, [missingPlayersCount, setMissingPlayersCount]);
  
  const handleDecrementPlayers = useCallback(() => {
    if (missingPlayersCount > 1) {
      setMissingPlayersCount(missingPlayersCount - 1);
    }
  }, [missingPlayersCount, setMissingPlayersCount]);
  
  const handleContinue = useCallback(() => {
    nextStep();
    router.push("/reservations/confirm");
  }, [nextStep, router]);
  
  const handleBack = useCallback(() => {
    prevStep();
    router.back();
  }, [prevStep, router]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.light.text.primary} />
          </Pressable>
          <Text style={styles.headerTitle}>¿Necesitas rival?</Text>
          <View style={{ width: 40 }} />
        </View>
        
        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: "80%" }]} />
          </View>
          <Text style={styles.progressText}>Paso 4 de 5</Text>
        </View>
        
        {/* Summary card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <MapPin size={16} color={colors.brand.primary} />
            <Text style={styles.summaryText}>
              {selectedCourt?.name || "Cancha"} • {selectedSport?.name || "Deporte"}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Calendar size={16} color={colors.brand.primary} />
            <Text style={styles.summaryText}>
              {selectedDate ? formatDate(selectedDate) : "Fecha"}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Clock size={16} color={colors.brand.primary} />
            <Text style={styles.summaryText}>
              {selectedTimeSlot
                ? `${selectedTimeSlot.start} - ${selectedTimeSlot.end}`
                : "Horario"}
            </Text>
          </View>
        </View>
        
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Toggle card */}
          <Pressable
            style={[
              styles.toggleCard,
              needsOpponent && styles.toggleCardActive,
            ]}
            onPress={handleToggleNeedsOpponent}
          >
            <View style={styles.toggleLeft}>
              <View
                style={[
                  styles.toggleIcon,
                  needsOpponent && styles.toggleIconActive,
                ]}
              >
                <UserPlus
                  size={24}
                  color={
                    needsOpponent
                      ? colors.light.text.onPrimary
                      : colors.brand.primary
                  }
                />
              </View>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>Busco contrincante</Text>
                <Text style={styles.toggleSubtitle}>
                  Tu reserva aparecerá en "Retos abiertos"
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.toggleSwitch,
                needsOpponent && styles.toggleSwitchActive,
              ]}
            >
              <View
                style={[
                  styles.toggleKnob,
                  needsOpponent && styles.toggleKnobActive,
                ]}
              />
            </View>
          </Pressable>
          
          {/* Players count */}
          {needsOpponent && (
            <View style={styles.playersSection}>
              <Text style={styles.sectionTitle}>
                ¿Cuántos jugadores necesitas?
              </Text>
              
              <View style={styles.counterContainer}>
                <Pressable
                  onPress={handleDecrementPlayers}
                  disabled={missingPlayersCount <= 1}
                  style={[
                    styles.counterButton,
                    missingPlayersCount <= 1 && styles.counterButtonDisabled,
                  ]}
                >
                  <MinusCircle
                    size={32}
                    color={
                      missingPlayersCount <= 1
                        ? colors.light.text.disabled
                        : colors.brand.primary
                    }
                  />
                </Pressable>
                
                <View style={styles.counterValue}>
                  <Text style={styles.counterNumber}>{missingPlayersCount}</Text>
                  <Text style={styles.counterLabel}>
                    jugador{missingPlayersCount !== 1 ? "es" : ""}
                  </Text>
                </View>
                
                <Pressable
                  onPress={handleIncrementPlayers}
                  disabled={missingPlayersCount >= 10}
                  style={[
                    styles.counterButton,
                    missingPlayersCount >= 10 && styles.counterButtonDisabled,
                  ]}
                >
                  <PlusCircle
                    size={32}
                    color={
                      missingPlayersCount >= 10
                        ? colors.light.text.disabled
                        : colors.brand.primary
                    }
                  />
                </Pressable>
              </View>
              
              {/* Comment */}
              <View style={styles.commentSection}>
                <Text style={styles.commentLabel}>
                  Mensaje para interesados (opcional)
                </Text>
                <TextInput
                  style={styles.commentInput}
                  placeholder="Ej: Nivel intermedio, buscamos dobles mixtos..."
                  placeholderTextColor={colors.light.text.tertiary}
                  value={opponentComment}
                  onChangeText={setOpponentComment}
                  multiline
                  numberOfLines={3}
                  maxLength={200}
                />
                <Text style={styles.commentCount}>
                  {opponentComment.length}/200
                </Text>
              </View>
              
              {/* Info box */}
              <View style={styles.infoBox}>
                <Info size={18} color={colors.brand.primary} />
                <Text style={styles.infoText}>
                  Los jugadores interesados podrán ver tu reserva y solicitarte
                  unirse. Tú decides a quién aceptas.
                </Text>
              </View>
            </View>
          )}
          
          {!needsOpponent && (
            <View style={styles.skipInfo}>
              <Users size={32} color={colors.light.text.tertiary} />
              <Text style={styles.skipTitle}>Reserva privada</Text>
              <Text style={styles.skipText}>
                Solo tú y las personas que invites directamente podrán ver esta
                reserva.
              </Text>
            </View>
          )}
        </ScrollView>
        
        {/* Bottom CTA */}
        <View style={styles.bottomCTA}>
          <Button onPress={handleContinue}>Continuar</Button>
        </View>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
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
  
  // Progress
  progressContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.light.border.light,
    borderRadius: 2,
    marginBottom: spacing[2],
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.brand.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },
  
  // Summary card
  summaryCard: {
    marginHorizontal: spacing[4],
    padding: spacing[3],
    backgroundColor: colors.brand.primaryLight + "20",
    borderRadius: spacing[2],
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  summaryText: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  
  // Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[32],
  },
  
  // Toggle card
  toggleCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing[4],
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing[3],
    borderWidth: 2,
    borderColor: colors.light.border.light,
    marginBottom: spacing[6],
  },
  toggleCardActive: {
    backgroundColor: colors.brand.primaryLight + "30",
    borderColor: colors.brand.primary,
  },
  toggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: spacing[3],
  },
  toggleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.brand.primaryLight + "40",
    alignItems: "center",
    justifyContent: "center",
  },
  toggleIconActive: {
    backgroundColor: colors.brand.primary,
  },
  toggleInfo: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  toggleSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.light.border.medium,
    padding: 2,
    justifyContent: "center",
  },
  toggleSwitchActive: {
    backgroundColor: colors.brand.primary,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.light.background.primary,
  },
  toggleKnobActive: {
    alignSelf: "flex-end",
  },
  
  // Players section
  playersSection: {
    marginBottom: spacing[4],
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  
  // Counter
  counterContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[6],
    marginBottom: spacing[6],
  },
  counterButton: {
    padding: spacing[2],
  },
  counterButtonDisabled: {
    opacity: 0.5,
  },
  counterValue: {
    alignItems: "center",
    minWidth: 80,
  },
  counterNumber: {
    fontSize: 40,
    fontWeight: typography.fontWeight.bold as any,
    color: colors.brand.primary,
  },
  counterLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  
  // Comment
  commentSection: {
    marginBottom: spacing[4],
  },
  commentLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium as any,
    color: colors.light.text.secondary,
    marginBottom: spacing[2],
  },
  commentInput: {
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing[2],
    padding: spacing[3],
    fontSize: typography.fontSize.base,
    color: colors.light.text.primary,
    minHeight: 80,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: colors.light.border.medium,
  },
  commentCount: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
    textAlign: "right",
    marginTop: spacing[1],
  },
  
  // Info box
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: spacing[3],
    backgroundColor: colors.brand.primaryLight + "20",
    borderRadius: spacing[2],
    gap: spacing[2],
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  
  // Skip info
  skipInfo: {
    alignItems: "center",
    padding: spacing[8],
  },
  skipTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.light.text.secondary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  skipText: {
    fontSize: typography.fontSize.base,
    color: colors.light.text.tertiary,
    textAlign: "center",
  },
  
  // Bottom CTA
  bottomCTA: {
    padding: spacing[4],
    paddingBottom: spacing[8],
    backgroundColor: colors.light.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
});

export default OpponentScreen;
