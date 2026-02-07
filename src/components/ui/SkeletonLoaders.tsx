/**
 * SkeletonLoaders
 * Colección de skeleton loaders reutilizables para estados de carga
 * Estilo minimalista — diseñados para imitar la estructura real del contenido
 */

import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { Skeleton } from "./Skeleton";
import { Card } from "./Card";
import { FadeIn } from "./animations";
import { colors, spacing } from "@/styles/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Notification Item Skeleton ──────────────────────────────
interface NotificationSkeletonProps {
  count?: number;
}

function SingleNotificationSkeleton({ index }: { index: number }) {
  return (
    <FadeIn delay={index * 80}>
      <View style={skeletonStyles.notificationItem}>
        <Skeleton circle size={40} />
        <View style={skeletonStyles.notificationContent}>
          <Skeleton width="70%" height={14} />
          <Skeleton
            width="90%"
            height={12}
            style={{ marginTop: 6 }}
          />
          <Skeleton width={60} height={10} style={{ marginTop: 6 }} />
        </View>
      </View>
    </FadeIn>
  );
}

export function NotificationSkeleton({ count = 6 }: NotificationSkeletonProps) {
  return (
    <View style={skeletonStyles.listContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <SingleNotificationSkeleton key={i} index={i} />
      ))}
    </View>
  );
}

// ─── Court Detail Skeleton ───────────────────────────────────
export function CourtDetailSkeleton() {
  return (
    <FadeIn>
      <View>
        {/* Image carousel placeholder */}
        <Skeleton
          width={SCREEN_WIDTH}
          height={256}
          borderRadius={0}
        />

        <View style={skeletonStyles.courtDetailContent}>
          {/* Name + address */}
          <Skeleton width="60%" height={24} style={{ marginBottom: 8 }} />
          <View style={skeletonStyles.row}>
            <Skeleton circle size={16} />
            <Skeleton width="70%" height={14} />
          </View>

          {/* Rating */}
          <View style={[skeletonStyles.row, { marginTop: 12 }]}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton
                key={i}
                width={18}
                height={18}
                borderRadius={2}
                style={{ marginRight: 2 }}
              />
            ))}
            <Skeleton width={80} height={14} style={{ marginLeft: 8 }} />
          </View>

          {/* Price card */}
          <Card style={skeletonStyles.courtCard}>
            <View style={skeletonStyles.rowSpaceBetween}>
              <View>
                <Skeleton width={100} height={12} />
                <Skeleton
                  width={120}
                  height={24}
                  style={{ marginTop: 6 }}
                />
              </View>
              <Skeleton width={40} height={40} borderRadius={8} />
            </View>
          </Card>

          {/* Schedule card */}
          <Card style={skeletonStyles.courtCard}>
            <View style={skeletonStyles.row}>
              <Skeleton circle size={20} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Skeleton width={60} height={12} />
                <Skeleton
                  width={140}
                  height={14}
                  style={{ marginTop: 4 }}
                />
              </View>
            </View>
          </Card>

          {/* Amenities */}
          <Skeleton width={80} height={16} style={{ marginTop: 16 }} />
          <View
            style={[
              skeletonStyles.row,
              { flexWrap: "wrap", marginTop: 12, gap: 12 },
            ]}
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <View key={i} style={[skeletonStyles.row, { width: "45%" }]}>
                <Skeleton width={24} height={24} borderRadius={4} />
                <Skeleton width={80} height={14} />
              </View>
            ))}
          </View>
        </View>
      </View>
    </FadeIn>
  );
}

// ─── Generic List Skeleton ───────────────────────────────────
interface ListSkeletonProps {
  count?: number;
}

function SingleListItemSkeleton({ index }: { index: number }) {
  return (
    <FadeIn delay={index * 80}>
      <View style={skeletonStyles.listItem}>
        <Skeleton width={56} height={56} borderRadius={12} />
        <View style={skeletonStyles.listItemContent}>
          <Skeleton width="65%" height={14} />
          <Skeleton width="45%" height={12} style={{ marginTop: 6 }} />
          <Skeleton width="30%" height={12} style={{ marginTop: 4 }} />
        </View>
      </View>
    </FadeIn>
  );
}

export function ListSkeleton({ count = 5 }: ListSkeletonProps) {
  return (
    <View style={skeletonStyles.listContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <SingleListItemSkeleton key={i} index={i} />
      ))}
    </View>
  );
}

// ─── Reservation Card Skeleton ───────────────────────────────
interface ReservationSkeletonProps {
  count?: number;
}

function SingleReservationSkeleton({ index }: { index: number }) {
  return (
    <FadeIn delay={index * 100}>
      <Card style={skeletonStyles.reservationCard}>
        <View style={skeletonStyles.row}>
          <Skeleton circle size={20} />
          <Skeleton width={120} height={14} />
        </View>
        <View style={[skeletonStyles.row, { marginTop: 10 }]}>
          <Skeleton circle size={16} />
          <Skeleton width="60%" height={12} />
        </View>
        <View style={[skeletonStyles.row, { marginTop: 10 }]}>
          <Skeleton circle size={16} />
          <Skeleton width={90} height={12} />
        </View>
        <View style={skeletonStyles.divider} />
        <View style={skeletonStyles.rowSpaceBetween}>
          <Skeleton width={80} height={28} borderRadius={14} />
          <Skeleton width={100} height={14} />
        </View>
      </Card>
    </FadeIn>
  );
}

export function ReservationSkeleton({
  count = 3,
}: ReservationSkeletonProps) {
  return (
    <View style={skeletonStyles.listContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <SingleReservationSkeleton key={i} index={i} />
      ))}
    </View>
  );
}

// ─── Map Explorer / Player Home Skeleton ─────────────────────
export function MapExplorerSkeleton() {
  return (
    <FadeIn>
      <View style={skeletonStyles.homeContainer}>
        {/* Search bar placeholder */}
        <Skeleton
          width="100%"
          height={44}
          borderRadius={22}
          style={{ marginBottom: spacing[3] }}
        />

        {/* Toggle + filter chips */}
        <View style={[skeletonStyles.row, { marginBottom: spacing[3] }]}>
          <Skeleton width={80} height={32} borderRadius={16} />
          <Skeleton width={80} height={32} borderRadius={16} />
        </View>
        <View style={[skeletonStyles.row, { marginBottom: spacing[4] }]}>
          {["all", "s1", "s2", "s3"].map((key) => (
            <Skeleton
              key={key}
              width={72}
              height={32}
              borderRadius={16}
            />
          ))}
        </View>

        {/* Map / List placeholder - large area */}
        <Skeleton
          width="100%"
          height={320}
          borderRadius={16}
          style={{ marginBottom: spacing[3] }}
        />

        {/* Court card placeholders */}
        {[0, 1].map((i) => (
          <FadeIn key={i} delay={i * 100}>
            <Card style={skeletonStyles.homeCourtCard}>
              <View style={skeletonStyles.row}>
                <Skeleton width={72} height={72} borderRadius={12} />
                <View style={{ flex: 1 }}>
                  <Skeleton width="70%" height={14} />
                  <Skeleton
                    width="50%"
                    height={12}
                    style={{ marginTop: 6 }}
                  />
                  <View style={[skeletonStyles.row, { marginTop: 8 }]}>
                    <Skeleton width={60} height={24} borderRadius={12} />
                    <Skeleton width={60} height={24} borderRadius={12} />
                  </View>
                </View>
              </View>
            </Card>
          </FadeIn>
        ))}
      </View>
    </FadeIn>
  );
}

// ─── Admin Dashboard / Calendar Skeleton ─────────────────────
export function DashboardSkeleton() {
  return (
    <FadeIn>
      <View style={skeletonStyles.homeContainer}>
        {/* Stats row */}
        <View
          style={[
            skeletonStyles.rowSpaceBetween,
            { marginBottom: spacing[4] },
          ]}
        >
          {[1, 2, 3].map((i) => (
            <View key={i} style={skeletonStyles.statBox}>
              <Skeleton width={36} height={28} />
              <Skeleton width={56} height={11} style={{ marginTop: 4 }} />
            </View>
          ))}
        </View>

        {/* View toggle + court filter */}
        <View
          style={[
            skeletonStyles.rowSpaceBetween,
            { marginBottom: spacing[3] },
          ]}
        >
          <Skeleton width={140} height={36} borderRadius={18} />
          <Skeleton width={140} height={36} borderRadius={18} />
        </View>

        {/* Date navigation */}
        <View
          style={[
            skeletonStyles.rowSpaceBetween,
            { marginBottom: spacing[4] },
          ]}
        >
          <Skeleton width={32} height={32} borderRadius={16} />
          <Skeleton width={160} height={20} />
          <Skeleton width={32} height={32} borderRadius={16} />
        </View>

        {/* Calendar time slots */}
        {Array.from({ length: 8 }).map((_, i) => (
          <FadeIn key={i} delay={i * 60}>
            <View
              style={[skeletonStyles.row, { marginBottom: spacing[2] }]}
            >
              <Skeleton width={48} height={14} />
              <Skeleton
                width={SCREEN_WIDTH - 100}
                height={44}
                borderRadius={8}
              />
            </View>
          </FadeIn>
        ))}
      </View>
    </FadeIn>
  );
}

// ─── Styles ──────────────────────────────────────────────────
const skeletonStyles = StyleSheet.create({
  listContainer: {
    paddingTop: spacing[2],
  },

  // Notification
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    gap: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.light.border.light,
  },
  notificationContent: {
    flex: 1,
    gap: 2,
  },

  // Court detail
  courtDetailContent: {
    padding: spacing[4],
  },
  courtCard: {
    padding: spacing[4],
    marginTop: spacing[3],
  },

  // Generic rows
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  rowSpaceBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  // List item
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    gap: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.light.border.light,
  },
  listItemContent: {
    flex: 1,
  },

  // Reservation card
  reservationCard: {
    marginHorizontal: spacing[4],
    marginBottom: spacing[3],
    padding: spacing[4],
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[3],
  },

  // Home / Dashboard
  homeContainer: {
    padding: spacing[4],
  },
  homeCourtCard: {
    marginBottom: spacing[3],
    padding: spacing[3],
  },
  statBox: {
    alignItems: "center" as const,
    flex: 1,
  },
});
