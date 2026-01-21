/**
 * TeamsListScreen
 * Pantalla principal para jugadores: lista de equipos + acciones rápidas
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import { Users } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { usePlayerTeamsList } from "../hooks/usePlayerTeamsList";
import { TeamCard, QuickActionCard } from "../components";

export function TeamsListScreen() {
  const router = useRouter();
  const { teams, loading } = usePlayerTeamsList();

  const handleTeamPress = (teamId: number) => {
    router.push(`/teams/${teamId}`);
  };

  const handleFindTeams = () => {
    // TODO: Implementar búsqueda de equipos
    console.log("Buscar equipos");
  };

  const handleCreateTeam = () => {
    router.push("/teams/new");
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.loadingText}>Cargando equipos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.light.background.secondary}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Mis Equipos</Text>
          <Text style={styles.subtitle}>
            Gestiona tus equipos y encuentra nuevos compañeros
          </Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <QuickActionCard
            emoji="🔍"
            label="Buscar equipos"
            onPress={handleFindTeams}
          />
          <QuickActionCard
            emoji="➕"
            label="Crear equipo"
            onPress={handleCreateTeam}
          />
        </View>

        {/* Teams List */}
        {teams.length > 0 ? (
          <View style={styles.teamsList}>
            <View style={styles.sectionHeader}>
              <Users size={20} color={colors.brand.primary} />
              <Text style={styles.sectionTitle}>
                {teams.length} {teams.length === 1 ? "equipo" : "equipos"}
              </Text>
            </View>
            {teams.map((team) => (
              <TeamCard
                key={team.id}
                {...team}
                onPress={() => handleTeamPress(team.id)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>👥</Text>
            <Text style={styles.emptyTitle}>No tienes equipos aún</Text>
            <Text style={styles.emptyDescription}>
              Crea tu primer equipo o únete a uno existente
            </Text>
          </View>
        )}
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
  loadingText: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[5],
  },
  header: {
    gap: spacing[2],
  },
  title: {
    fontSize: typography.fontSize["3xl"],
    fontWeight: "800",
    color: colors.light.text.primary,
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
  },
  quickActions: {
    flexDirection: "row",
    gap: spacing[3],
  },
  teamsList: {
    gap: spacing[4],
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing[10],
    gap: spacing[3],
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing[2],
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: "700",
    color: colors.light.text.primary,
  },
  emptyDescription: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
    textAlign: "center",
    maxWidth: 280,
  },
});
