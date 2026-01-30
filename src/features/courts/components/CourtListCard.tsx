/**
 * CourtListCard Component
 * Tarjeta reutilizable para mostrar información de una cancha
 */

import React from "react";
import { View, StyleSheet, Text, Image, Pressable } from "react-native";
import { MapPin } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VerifiedBadge } from "./VerifiedBadge";
import type { CourtWithDistance } from "@/features/courts/services/courts.service";

interface CourtListCardProps {
  court: CourtWithDistance;
  onPress: () => void;
}

export function CourtListCard({ court, onPress }: CourtListCardProps) {
  const isActive = court.active === "SI";

  return (
    <Pressable onPress={onPress} style={styles.cardWrapper}>
      <Card style={styles.card}>
        <View style={styles.cardContent}>
          {/* Image */}
          <View style={styles.imageContainer}>
            {court.firstImageUrl ? (
              <Image
                source={{ uri: court.firstImageUrl }}
                style={styles.image}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.noImageContainer}>
                <Text style={styles.noImageText}>Sin imagen</Text>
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
          <View style={styles.details}>
            <View style={styles.titleRow}>
              <View style={styles.titleWithBadge}>
                <Text style={styles.title} numberOfLines={1}>
                  {court.name}
                </Text>
                {court.verified === "SI" && (
                  <VerifiedBadge size="sm" />
                )}
              </View>
              {court.sportName && (
                <Badge variant="info" size="sm">
                  {court.sportName}
                </Badge>
              )}
            </View>

            <View style={styles.locationRow}>
              <MapPin size={16} color={colors.light.text.secondary} />
              <Text style={styles.address} numberOfLines={1}>
                {court.address}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.price}>
                ₡{court.pricePerHour.toLocaleString()}/hora
              </Text>
              {!isActive && (
                <Badge variant="warning" size="sm">
                  Inactiva
                </Badge>
              )}
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  card: {
    overflow: "hidden",
  },
  cardContent: {
    flexDirection: "row",
    padding: spacing[3],
    gap: spacing[3],
  },
  imageContainer: {
    position: "relative",
    width: 100,
    height: 100,
    borderRadius: 12,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  noImageContainer: {
    width: "100%",
    height: "100%",
    backgroundColor: colors.light.background.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    alignItems: "center",
    justifyContent: "center",
  },
  noImageText: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.tertiary,
    fontWeight: "400",
  },
  statusDot: {
    position: "absolute",
    top: spacing[2],
    right: spacing[2],
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.light.background.primary,
  },
  statusDotActive: {
    backgroundColor: colors.semantic.success.main,
  },
  statusDotInactive: {
    backgroundColor: colors.light.text.tertiary,
  },
  details: {
    flex: 1,
    justifyContent: "space-between",
    minWidth: 0,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  titleWithBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...typography.variants.h4,
    color: colors.light.text.primary,
    fontWeight: "700",
    flex: 1,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  address: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    flex: 1,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  price: {
    fontSize: typography.fontSize.sm,
    fontWeight: "700",
    color: colors.brand.primary,
  },
});
