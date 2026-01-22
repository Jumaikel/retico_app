/**
 * TeamDetailScreen
 * Pantalla de detalle del equipo con tabs
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ChevronLeft,
  Users,
  BarChart3,
  Calendar,
  Settings,
} from "lucide-react-native";
import { colors, spacing, typography, shadows } from "@/styles/theme";
import { usePlayerTeamDetail } from "../hooks/usePlayerTeamDetail";
import {
  TeamTabs,
  TeamMemberRow,
  TeamStatRow,
  TeamMatchRow,
} from "../components";

type Tab = "members" | "stats" | "history" | "reservations";

export function TeamDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const teamId = parseInt(id || "0", 10);
  const [activeTab, setActiveTab] = useState<Tab>("members");

  const teamDetail = usePlayerTeamDetail(teamId);

  if (!teamDetail) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.errorText}>Equipo no encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { team, sportName, emoji, stats, members, matches, reservations } =
    teamDetail;

  const renderTabContent = () => {
    switch (activeTab) {
      case "members":
        return (
          <View style={styles.tabContent}>
            {members.map((member) => (
              <TeamMemberRow
                key={member.userId}
                initials={member.initials}
                fullName={member.fullName}
                rating={member.rating}
                matchesPlayed={member.matchesPlayed}
                position={member.position}
                isAdmin={member.isAdmin}
              />
            ))}
          </View>
        );

      case "stats":
        return (
          <View style={styles.tabContent}>
            <TeamStatRow icon={Users} label="Miembros" value={stats.members} />
            <TeamStatRow
              icon={BarChart3}
              label="Partidos jugados"
              value={stats.matchesPlayed}
            />
            <TeamStatRow
              icon={BarChart3}
              label="Victorias"
              value={stats.wins}
            />
            <TeamStatRow
              icon={BarChart3}
              label="Derrotas"
              value={stats.losses}
            />
            <TeamStatRow icon={BarChart3} label="Empates" value={stats.draws} />
          </View>
        );

      case "history":
        return (
          <View style={styles.tabContent}>
            {matches.length > 0 ? (
              matches.map((match) => (
                <TeamMatchRow
                  key={match.id}
                  opponent={match.opponent}
                  date={match.date}
                  result={match.result}
                  score={match.score}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📊</Text>
                <Text style={styles.emptyText}>
                  No hay partidos registrados
                </Text>
              </View>
            )}
          </View>
        );

      case "reservations":
        return (
          <View style={styles.tabContent}>
            {reservations.length > 0 ? (
              reservations.map((reservation) => (
                <View key={reservation.id} style={styles.reservationCard}>
                  <View style={styles.reservationHeader}>
                    <Calendar size={20} color={colors.brand.primary} />
                    <Text style={styles.reservationDate}>
                      {reservation.date}
                    </Text>
                  </View>
                  <Text style={styles.reservationTime}>
                    {reservation.startTime} - {reservation.endTime}
                  </Text>
                  <Text style={styles.reservationCourt}>
                    Cancha ***REMOVED***{reservation.courtId}
                  </Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📅</Text>
                <Text style={styles.emptyText}>
                  No hay reservas programadas
                </Text>
              </View>
            )}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.brand.primary}
      />

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.light.text.onPrimary} />
        </Pressable>
        <Pressable
          onPress={() => router.push(`/teams/${teamId}/edit`)}
          style={styles.settingsButton}
        >
          <Settings size={24} color={colors.light.text.onPrimary} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Team Header Card */}
        <View style={styles.teamHeader}>
          <View style={styles.emojiBox}>
            <Text style={styles.emoji}>{emoji}</Text>
          </View>
          <Text style={styles.teamName}>{team?.name || "Equipo"}</Text>
          <View style={styles.sportBadge}>
            <Text style={styles.sportText}>{sportName}</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.members}</Text>
              <Text style={styles.statLabel}>Miembros</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.wins}</Text>
              <Text style={styles.statLabel}>Victorias</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.rating.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TeamTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </View>

        {/* Tab Content */}
        {renderTabContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: typography.fontSize.md,
    color: colors.semantic.error.dark,
  },
  header: {
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    padding: spacing[2],
  },
  settingsButton: {
    padding: spacing[2],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[4],
  },
  teamHeader: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius["2xl"],
    padding: spacing[5],
    alignItems: "center",
    gap: spacing[3],
    ...shadows.md,
  },
  emojiBox: {
    width: 80,
    height: 80,
    borderRadius: spacing.radius["2xl"],
    backgroundColor: colors.brand.accent,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.sm,
  },
  emoji: {
    fontSize: 48,
  },
  teamName: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: "800",
    color: colors.light.text.primary,
    textAlign: "center",
  },
  sportBadge: {
    backgroundColor: colors.brand.accent,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[1],
    borderRadius: spacing.radius.full,
  },
  sportText: {
    fontSize: typography.fontSize.xs,
    fontWeight: "600",
    color: colors.brand.primaryDark,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing[6],
    marginTop: spacing[2],
  },
  statBox: {
    alignItems: "center",
    gap: spacing[1],
  },
  statValue: {
    fontSize: typography.fontSize["2xl"],
    fontWeight: "800",
    color: colors.brand.primary,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.light.text.secondary,
  },
  tabsContainer: {
    marginTop: spacing[2],
  },
  tabContent: {
    gap: spacing[3],
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: spacing[8],
    gap: spacing[2],
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
  },
  reservationCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing.radius.xl,
    padding: spacing[4],
    gap: spacing[2],
    ...shadows.sm,
  },
  reservationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  reservationDate: {
    fontSize: typography.fontSize.md,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  reservationTime: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  reservationCourt: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.primary,
  },
});
