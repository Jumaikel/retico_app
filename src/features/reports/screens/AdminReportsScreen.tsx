/**
 * AdminReportsScreen
 * Pantalla de reportes para administradores
 */

import React, { useState } from "react";
import { View, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import {
  ReportsHeader,
  KpiCard,
  WeeklyOccupancyCard,
  TopTimesCard,
  TopCourtsCard,
  ExportReportsCard,
} from "../components/ReportsComponents";
import { useReports } from "../hooks/useReports";
import type { ReportRange } from "../types";
import { colors, spacing } from "@/styles/theme";

const rangeTabs = [
  { value: "week" as ReportRange, label: "Semana" },
  { value: "month" as ReportRange, label: "Mes" },
  { value: "year" as ReportRange, label: "Año" },
];

export default function AdminReportsScreen() {
  const [range, setRange] = useState<ReportRange>("month");
  const { data, isLoading } = useReports(range);

  const handleExport = () => {
    console.log("TODO: Export reports as PDF/Excel");
    // TODO: Implementar funcionalidad de exportar
  };

  return (
    <View style={styles.container}>
      <ReportsHeader onPressExport={handleExport} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Range Tabs */}
        <View style={styles.tabsContainer}>
          <SegmentedTabs tabs={rangeTabs} value={range} onChange={setRange} />
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
          </View>
        ) : data ? (
          <>
            {/* KPI Cards */}
            <View style={styles.kpiSection}>
              {data.kpis.map((kpi, idx) => (
                <KpiCard key={idx} metric={kpi} />
              ))}
            </View>

            {/* Weekly Occupancy */}
            <View style={styles.section}>
              <WeeklyOccupancyCard data={data.weeklyOccupancy} />
            </View>

            {/* Top Times */}
            <View style={styles.section}>
              <TopTimesCard data={data.topTimeSlots} />
            </View>

            {/* Top Courts */}
            <View style={styles.section}>
              <TopCourtsCard data={data.topCourts} />
            </View>

            {/* Export Card */}
            <View style={styles.section}>
              <ExportReportsCard onPress={handleExport} />
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  tabsContainer: {
    paddingHorizontal: spacing[3],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
  },
  loadingContainer: {
    paddingVertical: spacing[20],
    alignItems: "center",
  },
  kpiSection: {
    paddingHorizontal: spacing[3],
    gap: spacing[3],
    marginBottom: spacing[3],
  },
  section: {
    paddingHorizontal: spacing[3],
    marginBottom: spacing[3],
  },
});
