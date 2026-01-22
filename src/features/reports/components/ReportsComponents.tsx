/**
 * Reports Components
 * Componentes para la pantalla de reportes del admin
 */

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Download,
  DollarSign,
  Calendar,
  TrendingUp,
  BarChart3,
  Clock,
  Trophy,
} from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, typography } from "@/styles/theme";
import type { KpiMetric, OccupancyDay, TopTimeSlot, TopCourt } from "../types";

/**
 * ReportsHeader
 * Header de la pantalla de reportes con botón de exportar
 */
interface ReportsHeaderProps {
  title?: string;
  onPressExport?: () => void;
}

export function ReportsHeader({
  title = "Reportes",
  onPressExport,
}: ReportsHeaderProps) {
  return (
    <SafeAreaView style={styles.header} edges={["top"]}>
      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>{title}</Text>

        <Pressable
          style={styles.exportButton}
          onPress={onPressExport}
          accessibilityLabel="Exportar reportes"
        >
          <Download size={22} color={colors.light.text.secondary} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/**
 * KpiCard
 * Tarjeta de KPI con métrica, delta y icono
 */
interface KpiCardProps {
  metric: KpiMetric;
}

const iconMap = {
  dollar: DollarSign,
  calendar: Calendar,
  chart: TrendingUp,
};

export function KpiCard({ metric }: KpiCardProps) {
  const Icon = metric.icon ? iconMap[metric.icon] : TrendingUp;
  const isPositive = metric.deltaPercent >= 0;

  return (
    <Card style={styles.kpiCard}>
      <View style={styles.kpiContent}>
        <View style={styles.kpiLeft}>
          <View style={styles.kpiHeader}>
            <View style={styles.kpiIconContainer}>
              <Icon size={20} color={colors.brand.primary} />
            </View>
            <Text style={styles.kpiLabel}>{metric.label}</Text>
          </View>

          <Text style={styles.kpiValue}>{metric.value}</Text>
          <Text style={styles.kpiPrevious}>{metric.previousValueText}</Text>
        </View>

        <View
          style={[
            styles.deltaContainer,
            {
              backgroundColor: isPositive
                ? colors.semantic.success.light
                : colors.semantic.error.light,
            },
          ]}
        >
          <Text
            style={[
              styles.deltaText,
              {
                color: isPositive
                  ? colors.semantic.success.main
                  : colors.semantic.error.main,
              },
            ]}
          >
            {isPositive ? "+" : ""}
            {metric.deltaPercent}%
          </Text>
        </View>
      </View>
    </Card>
  );
}

/**
 * ProgressBarRow
 * Fila con barra de progreso para ocupación
 */
interface ProgressBarRowProps {
  label: string;
  percent: number;
}

function ProgressBarRow({ label, percent }: ProgressBarRowProps) {
  return (
    <View style={styles.progressRow}>
      <Text style={styles.progressLabel}>{label}</Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressBar, { width: `${percent}%` }]}>
          <Text style={styles.progressText}>{percent}%</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * WeeklyOccupancyCard
 * Tarjeta de ocupación semanal con barras de progreso
 */
interface WeeklyOccupancyCardProps {
  data: OccupancyDay[];
}

export function WeeklyOccupancyCard({ data }: WeeklyOccupancyCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <BarChart3 size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Ocupación semanal</Text>
      </View>

      <View style={styles.occupancyList}>
        {data.map((day, idx) => (
          <ProgressBarRow
            key={idx}
            label={day.dayLabel}
            percent={day.percent}
          />
        ))}
      </View>
    </Card>
  );
}

/**
 * RankRow
 * Fila de ranking para horarios
 */
interface RankRowProps {
  rank: number;
  timeRange: string;
  reservations: number;
  revenue: number;
  isLast?: boolean;
}

function RankRow({
  rank,
  timeRange,
  reservations,
  revenue,
  isLast,
}: RankRowProps) {
  return (
    <View style={[styles.rankRow, !isLast && styles.rankRowBorder]}>
      <View style={styles.rankBadge}>
        <Text style={styles.rankNumber}>{rank}</Text>
      </View>

      <View style={styles.rankInfo}>
        <Text style={styles.rankTitle}>{timeRange}</Text>
        <Text style={styles.rankSubtitle}>{reservations} reservas</Text>
      </View>

      <Text style={styles.rankRevenue}>₡{revenue.toLocaleString("es-CR")}</Text>
    </View>
  );
}

/**
 * TopTimesCard
 * Tarjeta de horarios más reservados
 */
interface TopTimesCardProps {
  data: TopTimeSlot[];
}

export function TopTimesCard({ data }: TopTimesCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <Clock size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Horarios más reservados</Text>
      </View>

      <View>
        {data.map((slot, idx) => (
          <RankRow
            key={slot.rank}
            rank={slot.rank}
            timeRange={slot.timeRange}
            reservations={slot.reservations}
            revenue={slot.revenue}
            isLast={idx === data.length - 1}
          />
        ))}
      </View>
    </Card>
  );
}

/**
 * CourtRankRow
 * Fila de ranking para canchas
 */
interface CourtRankRowProps {
  rank: number;
  courtName: string;
  sport: string;
  reservations: number;
  revenue: number;
  isLast?: boolean;
}

function CourtRankRow({
  rank,
  courtName,
  sport,
  reservations,
  revenue,
  isLast,
}: CourtRankRowProps) {
  return (
    <View style={[styles.rankRow, !isLast && styles.rankRowBorder]}>
      <View style={styles.rankBadge}>
        <Text style={styles.rankNumber}>{rank}</Text>
      </View>

      <View style={styles.rankInfo}>
        <Text style={styles.rankTitle}>{courtName}</Text>
        <View style={styles.courtMeta}>
          <Badge variant="info" size="sm">
            {sport}
          </Badge>
          <Text style={styles.rankSubtitle}>{reservations} reservas</Text>
        </View>
      </View>

      <Text style={styles.rankRevenue}>₡{revenue.toLocaleString("es-CR")}</Text>
    </View>
  );
}

/**
 * TopCourtsCard
 * Tarjeta de canchas más rentables
 */
interface TopCourtsCardProps {
  data: TopCourt[];
}

export function TopCourtsCard({ data }: TopCourtsCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <Trophy size={20} color={colors.brand.primary} />
        <Text style={styles.cardTitle}>Canchas más rentables</Text>
      </View>

      <View>
        {data.map((court, idx) => (
          <CourtRankRow
            key={court.rank}
            rank={court.rank}
            courtName={court.courtName}
            sport={court.sport}
            reservations={court.reservations}
            revenue={court.revenue}
            isLast={idx === data.length - 1}
          />
        ))}
      </View>
    </Card>
  );
}

/**
 * ExportReportsCard
 * Tarjeta con botón de exportar reportes
 */
interface ExportReportsCardProps {
  onPress?: () => void;
}

export function ExportReportsCard({ onPress }: ExportReportsCardProps) {
  return (
    <Card style={styles.exportCard}>
      <Pressable onPress={onPress}>
        <LinearGradient
          colors={[colors.brand.primary, colors.brand.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.exportGradient}
        >
          <View style={styles.exportContent}>
            <View style={styles.exportText}>
              <Text style={styles.exportTitle}>Exportar reportes</Text>
              <Text style={styles.exportSubtitle}>
                Descarga tus datos en formato PDF o Excel
              </Text>
            </View>

            <View style={styles.exportIconContainer}>
              <Download size={20} color={colors.light.background.primary} />
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  // Header
  header: {
    backgroundColor: colors.light.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
  },
  exportButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  // KPI Card
  kpiCard: {
    padding: spacing[4],
  },
  kpiContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  kpiLeft: {
    flex: 1,
  },
  kpiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  kpiIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.brand.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light.text.secondary,
  },
  kpiValue: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
    marginBottom: spacing[1],
  },
  kpiPrevious: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  deltaContainer: {
    borderRadius: 16,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
  },
  deltaText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },

  // Card base
  card: {
    padding: spacing[4],
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  cardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
  },

  // Occupancy
  occupancyList: {
    gap: spacing[3],
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  progressLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.light.text.primary,
    width: 32,
  },
  progressTrack: {
    flex: 1,
    height: 24,
    backgroundColor: colors.light.background.secondary,
    borderRadius: 12,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: colors.brand.primary,
    borderRadius: 12,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingRight: spacing[2],
  },
  progressText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.background.primary,
  },

  // Rank rows
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[3],
  },
  rankRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border.light,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brand.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  rankNumber: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.brand.primary,
  },
  rankInfo: {
    flex: 1,
  },
  rankTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.text.primary,
  },
  rankSubtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  courtMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[1],
  },
  rankRevenue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.brand.primary,
  },

  // Export card
  exportCard: {
    overflow: "hidden",
    padding: 0,
  },
  exportGradient: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  exportContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  exportText: {
    flex: 1,
  },
  exportTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.light.background.primary,
  },
  exportSubtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.light.background.primary,
    opacity: 0.9,
    marginTop: spacing[1],
  },
  exportIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
});
