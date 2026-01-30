/**
 * Courts Components
 * Componentes para la gestión de canchas
 */

import React from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { Plus, MapPin, Edit, Power, Calendar, Eye } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VerifiedBadge } from "./VerifiedBadge";
import type { Court, CourtsStats as CourtsStatsType } from "../types";

// ====================================
// CreateCourtCTA Component
// ====================================
interface CreateCourtCTAProps {
  onPress: () => void;
}

export function CreateCourtCTA({ onPress }: CreateCourtCTAProps) {
  return (
    <Pressable onPress={onPress} style={styles.ctaContainer}>
      <LinearGradient
        colors={[colors.gradients.primary[0], colors.gradients.primary[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.ctaGradient}
      >
        <View style={styles.ctaContent}>
          <View style={styles.ctaTextContainer}>
            <Text style={styles.ctaTitle}>Crear nueva cancha</Text>
            <Text style={styles.ctaSubtitle}>
              Agrega una nueva cancha a tu inventario
            </Text>
          </View>

          <View style={styles.ctaIconContainer}>
            <Plus size={22} color="white" />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

// ====================================
// StatCard Component (Internal)
// ====================================
interface StatCardProps {
  value: number;
  label: string;
  valueColor: string;
}

function StatCard({ value, label, valueColor }: StatCardProps) {
  return (
    <Card style={styles.statCard}>
      <Text style={[styles.statValue, { color: valueColor }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );
}

// ====================================
// CourtsStats Component
// ====================================
export function CourtsStats({ total, active, inactive }: CourtsStatsType) {
  return (
    <View style={styles.statsRow}>
      <StatCard value={total} label="Total" valueColor={colors.sport.futbol} />
      <View style={styles.statsSpacer} />
      <StatCard
        value={active}
        label="Activas"
        valueColor={colors.semantic.success.main}
      />
      <View style={styles.statsSpacer} />
      <StatCard
        value={inactive}
        label="Inactivas"
        valueColor={colors.light.text.tertiary}
      />
    </View>
  );
}

// ====================================
// CourtOptionsMenu Component
// ====================================
interface CourtOptionsMenuProps {
  onPressSchedule: () => void;
  onPressDetails: () => void;
  onRequestClose: () => void;
}

export function CourtOptionsMenu({
  onPressSchedule,
  onPressDetails,
  onRequestClose,
}: CourtOptionsMenuProps) {
  const handlePress = (action: () => void) => {
    onRequestClose();
    action();
  };

  return (
    <View style={styles.optionsMenu}>
      <Card style={styles.optionsCard}>
        <Pressable
          style={styles.optionButton}
          onPress={() => handlePress(onPressSchedule)}
        >
          <Calendar size={20} color={colors.light.text.secondary} />
          <Text style={styles.optionText}>Gestionar horarios</Text>
        </Pressable>

        <Pressable
          style={[styles.optionButton, styles.optionButtonLast]}
          onPress={() => handlePress(onPressDetails)}
        >
          <Eye size={20} color={colors.light.text.secondary} />
          <Text style={styles.optionText}>Ver reservas</Text>
        </Pressable>
      </Card>
    </View>
  );
}

// ====================================
// CourtCard Component
// ====================================
interface CourtCardProps {
  court: Court;
  isOptionsOpen: boolean;
  onPress: () => void;
  onPressEdit: () => void;
  onToggleStatus: () => void;
  onPressOptions: () => void;
  onPressSchedule: () => void;
  onPressReservations: () => void;
  onRequestCloseOptions: () => void;
}

export function CourtCard({
  court,
  isOptionsOpen,
  onPress,
  onPressEdit,
  onToggleStatus,
  onPressOptions,
  onPressSchedule,
  onPressReservations,
  onRequestCloseOptions,
}: CourtCardProps) {
  const isActive = court.active === "SI";

  return (
    <View style={styles.cardWrapper}>
      <Pressable onPress={onPress}>
        <Card style={styles.courtCard}>
          <View style={styles.courtContent}>
            {/* Image */}
            <View style={styles.courtImageContainer}>
              {court.firstImageUrl ? (
                <Image
                  source={{ uri: court.firstImageUrl }}
                  style={styles.courtImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderText}>Sin imagen</Text>
                </View>
              )}
              <View
                style={[
                  styles.statusDot,
                  isActive ? styles.statusDotActive : styles.statusDotInactive,
                ]}
              />
            </View>

            {/* Content */}
            <View style={styles.courtDetails}>
              <View style={styles.courtHeader}>
                <View style={styles.courtTitleContainer}>
                  <View style={styles.courtTitleRow}>
                    <Text style={styles.courtTitle}>{court.name}</Text>
                    {court.verified === "SI" && (
                      <VerifiedBadge size="sm" />
                    )}
                  </View>
                  {court.sportName && (
                    <View style={styles.courtBadge}>
                      <Badge variant="info" size="sm">
                        {court.sportName}
                      </Badge>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.courtInfo}>
                <View style={styles.courtInfoRow}>
                  <MapPin size={18} color={colors.light.text.secondary} />
                  <Text style={styles.courtAddress}>{court.address}</Text>
                </View>

                <View style={styles.courtPriceRow}>
                  <Text style={styles.courtPrice}>
                    ₡ {court.pricePerHour.toLocaleString()}/hora
                  </Text>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.courtActions}>
                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={onPressEdit}
                    style={styles.actionButtonSecondary}
                  >
                    <Edit size={16} color={colors.brand.primary} />
                    <Text style={styles.actionButtonSecondaryText}>Editar</Text>
                  </Pressable>

                  <View style={styles.actionSpacer} />

                  <Pressable
                    onPress={onPressSchedule}
                    style={styles.actionButtonSecondary}
                  >
                    <Calendar size={16} color={colors.brand.primary} />
                    <Text style={styles.actionButtonSecondaryText}>
                      Horarios
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.actionsRowSpacer} />

                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={onPressReservations}
                    style={styles.actionButtonSecondary}
                  >
                    <Eye size={16} color={colors.brand.primary} />
                    <Text style={styles.actionButtonSecondaryText}>
                      Reservas
                    </Text>
                  </Pressable>

                  <View style={styles.actionSpacer} />

                  <Pressable
                    onPress={onToggleStatus}
                    style={styles.actionButtonPrimary}
                  >
                    <Power size={16} color="white" />
                    <Text style={styles.actionButtonPrimaryText}>
                      {isActive ? "Desactivar" : "Activar"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </Card>
      </Pressable>
    </View>
  );
}

// ====================================
// Styles
// ====================================
const styles = StyleSheet.create({
  // CTA Styles
  ctaContainer: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: spacing[4],
  },
  ctaGradient: {
    borderRadius: 16,
  },
  ctaContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
  },
  ctaTextContainer: {
    flex: 1,
    paddingRight: spacing[3],
  },
  ctaTitle: {
    ...typography.variants.h3,
    color: colors.light.background.primary,
    fontWeight: "800",
  },
  ctaSubtitle: {
    ...typography.variants.body,
    color: colors.light.background.primary,
    opacity: 0.9,
    marginTop: spacing[1],
  },
  ctaIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },

  // Stats Styles
  statsRow: {
    flexDirection: "row",
    marginVertical: spacing[4],
  },
  statCard: {
    flex: 1,
    paddingVertical: spacing[3],
    alignItems: "center",
  },
  statsSpacer: {
    width: spacing[3],
  },
  statValue: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: "800",
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
    marginTop: spacing[1],
  },

  // Options Menu Styles
  optionsMenu: {
    position: "absolute",
    right: spacing[4],
    top: spacing[3],
    zIndex: 20,
    width: 220,
  },
  optionsCard: {
    padding: spacing[2],
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    gap: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  optionButtonLast: {
    borderBottomWidth: 0,
  },
  optionText: {
    ...typography.variants.body,
    color: colors.light.text.primary,
  },

  // Court Card Styles
  cardWrapper: {
    position: "relative",
    marginBottom: spacing[3],
    ...shadows.md,
  },
  courtCard: {
    overflow: "hidden",
  },
  courtContent: {
    flexDirection: "row",
    padding: spacing[4],
    gap: spacing[3],
  },
  courtImageContainer: {
    position: "relative",
    width: 96,
    height: 96,
    borderRadius: 16,
    overflow: "hidden",
  },
  courtImage: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    backgroundColor: colors.light.background.tertiary,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    fontWeight: "500",
  },
  statusDot: {
    position: "absolute",
    top: spacing[2],
    right: spacing[2],
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.light.background.primary,
  },
  statusDotActive: {
    backgroundColor: colors.semantic.success.main,
  },
  statusDotInactive: {
    backgroundColor: colors.light.text.tertiary,
  },
  courtDetails: {
    flex: 1,
    marginLeft: spacing[4],
    minWidth: 0,
  },
  courtHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  courtTitleContainer: {
    flex: 1,
    paddingRight: spacing[2],
  },
  courtTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    flexWrap: "wrap",
  },
  courtTitle: {
    ...typography.variants.h3,
    color: colors.light.text.primary,
    fontWeight: "800",
  },
  courtBadge: {
    marginTop: spacing[2],
    alignSelf: "flex-start",
  },
  optionsButton: {
    padding: spacing[1],
  },
  courtInfo: {
    marginTop: spacing[3],
    gap: spacing[2],
  },
  courtInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  courtAddress: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    flex: 1,
  },
  courtPriceRow: {
    marginTop: spacing[1],
    paddingLeft: spacing[1],
  },
  courtPrice: {
    fontSize: typography.fontSize.sm,
    fontWeight: "700",
    color: colors.brand.primary,
  },
  courtActions: {
    marginTop: spacing[4],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  actionsRow: {
    flexDirection: "row",
    gap: spacing[2],
  },
  actionsRowSpacer: {
    height: spacing[2],
  },
  actionSpacer: {
    width: spacing[2],
  },
  actionButtonSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 8,
    backgroundColor: colors.light.background.secondary,
    gap: spacing[1],
  },
  actionButtonSecondaryText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.primary,
  },
  actionButtonPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: 8,
    backgroundColor: colors.brand.primary,
    gap: spacing[1],
  },
  actionButtonPrimaryText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.light.background.primary,
  },
});
