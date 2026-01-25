/**
 * ListTab Component
 * Tab que muestra las canchas en formato de tarjetas
 */

import React from "react";
import {
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Text,
  Image,
  Pressable,
  RefreshControl,
} from "react-native";
import { MapPin } from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { CourtWithDistance } from "@/features/courts/services/courts.service";

interface ListTabProps {
  courts: CourtWithDistance[];
  isLoading: boolean;
  onCourtPress?: (courtId: string) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

interface CourtListCardProps {
  court: CourtWithDistance;
  onPress: () => void;
}

function CourtListCard({ court, onPress }: CourtListCardProps) {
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
              <Text style={styles.title} numberOfLines={1}>
                {court.name}
              </Text>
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

export function ListTab({ courts, isLoading, onCourtPress, refreshing = false, onRefresh }: ListTabProps) {
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (courts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          No hay canchas disponibles con los filtros seleccionados
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={courts}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <CourtListCard
          court={item}
          onPress={() => onCourtPress?.(item.id.toString())}
        />
      )}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.brand.primary]}
          tintColor={colors.brand.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.primary,
    padding: spacing[4],
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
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
