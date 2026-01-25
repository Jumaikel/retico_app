/**
 * ChallengeCardSkeleton Component
 * Skeleton loader que replica la estructura de ChallengeCard
 *
 * Uso:
 * {isLoading ? (
 *   <ChallengeCardSkeleton count={3} />
 * ) : (
 *   <FlatList data={challenges} ... />
 * )}
 */

import React from "react";
import { View, StyleSheet } from "react-native";
import { Card } from "@/components/ui/Card";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { FadeIn } from "@/components/ui/animations";
import { colors, spacing, shadows } from "@/styles/theme";

interface ChallengeCardSkeletonProps {
  /** Número de cards skeleton a mostrar */
  count?: number;
  /** Si debe animar la aparición */
  animated?: boolean;
}

function SingleSkeleton({ index }: { index: number }) {
  return (
    <FadeIn delay={index * 100}>
      <Card style={styles.card} elevated>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.sportBadge}>
            <Skeleton circle size={16} />
            <Skeleton width={60} height={14} />
          </View>
          <View style={styles.headerBadges}>
            <Skeleton width={70} height={22} borderRadius={11} />
            <Skeleton width={55} height={22} borderRadius={11} />
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Date & Time */}
          <View style={styles.dateTimeContainer}>
            <Skeleton circle size={18} />
            <View style={styles.dateTimeContent}>
              <Skeleton width={120} height={16} style={styles.marginBottom} />
              <Skeleton width={100} height={14} />
            </View>
          </View>

          {/* Location */}
          <View style={styles.row}>
            <Skeleton circle size={18} />
            <View style={styles.rowContent}>
              <Skeleton width="70%" height={16} style={styles.marginBottom} />
              <Skeleton width={100} height={12} />
            </View>
          </View>

          {/* Message */}
          <View style={styles.messageContainer}>
            <SkeletonText lines={2} lineHeight={12} spacing={6} />
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.organizer}>
            <Skeleton circle size={32} />
            <Skeleton width={80} height={14} />
          </View>
          <Skeleton width={100} height={32} borderRadius={spacing[2]} />
        </View>
      </Card>
    </FadeIn>
  );
}

export function ChallengeCardSkeleton({
  count = 3,
  animated = true,
}: ChallengeCardSkeletonProps) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <SingleSkeleton key={index} index={animated ? index : 0} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing[4],
    marginVertical: spacing[2],
    padding: spacing[4],
    ...shadows.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
  },
  sportBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  headerBadges: {
    flexDirection: "row",
    gap: spacing[2],
  },
  content: {
    marginBottom: spacing[3],
  },
  dateTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.background.tertiary,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing[2],
    marginBottom: spacing[3],
    gap: spacing[2],
  },
  dateTimeContent: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: spacing[2],
    gap: spacing[2],
  },
  rowContent: {
    flex: 1,
  },
  messageContainer: {
    backgroundColor: colors.light.background.secondary,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: spacing[2],
    marginTop: spacing[2],
    borderLeftWidth: 3,
    borderLeftColor: colors.light.background.tertiary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.light.border.light,
  },
  organizer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  marginBottom: {
    marginBottom: spacing[1],
  },
});
