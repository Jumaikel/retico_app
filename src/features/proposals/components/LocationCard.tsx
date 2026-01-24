/**
 * LocationCard Component
 * Tarjeta de ubicación con mapa
 *
 * Actualizado para usar ProposalLocationVM
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "@/styles/theme";
import type { ProposalLocationVM } from "../utils/proposalMappers";

interface LocationCardProps {
  location: ProposalLocationVM;
  onOpenMap?: () => void;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 0,
  }).format(price);
}

export function LocationCard({ location, onOpenMap }: LocationCardProps) {
  const handleOpenMap = () => {
    if (onOpenMap) {
      onOpenMap();
    } else {
      const url = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
      Linking.openURL(url);
    }
  };

  return (
    <View style={styles.container}>
      {/* Court Name */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="business" size={20} color={colors.brand.primary} />
        </View>
        <View style={styles.headerContent}>
          <Text style={styles.courtName}>{location.courtName}</Text>
          <Text style={styles.price}>
            {formatPrice(location.pricePerHour)}/hora
          </Text>
        </View>
      </View>

      {/* Address */}
      <View style={styles.addressRow}>
        <Ionicons
          name="location-outline"
          size={18}
          color={colors.light.text.secondary}
        />
        <Text style={styles.address}>{location.address}</Text>
      </View>

      {/* Map Button */}
      <TouchableOpacity
        style={styles.mapButton}
        onPress={handleOpenMap}
        activeOpacity={0.7}
      >
        <Ionicons name="map-outline" size={18} color={colors.brand.primary} />
        <Text style={styles.mapButtonText}>Ver en mapa</Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.brand.primary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[3],
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.background.tertiary,
    alignItems: "center",
    justifyContent: "center",
  },
  headerContent: {
    flex: 1,
  },
  courtName: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
    marginBottom: spacing[0.5],
  },
  price: {
    ...typography.variants.bodySmall,
    color: colors.brand.primary,
    fontWeight: "500",
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  address: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    flex: 1,
  },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[1.5],
    paddingVertical: spacing[2.5],
    backgroundColor: colors.light.background.tertiary,
    borderRadius: spacing.radius.md,
  },
  mapButtonText: {
    ...typography.variants.label,
    color: colors.brand.primary,
    fontWeight: "500",
  },
});
