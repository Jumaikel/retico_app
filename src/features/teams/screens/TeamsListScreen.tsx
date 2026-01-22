/**
 * TeamsListScreen
 * Pantalla principal para jugadores: lista de equipos + acciones rápidas
 */

import React from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { useRouter, Stack } from "expo-router";
import { colors, spacing } from "@/styles/theme";
import { usePlayerTeamsList } from "../hooks/usePlayerTeamsList";
import { TeamCard, QuickActionCard } from "../components";
import { SectionHeader, EmptyState, LoadingState } from "@/components/ui";

export function TeamsListScreen() {
  const router = useRouter();
  const { teams, loading } = usePlayerTeamsList();

  const handleTeamPress = (teamId: number) => {
    router.push(`/teams/${teamId}`);
  };

  const handleFindTeams = () => {
    console.log("Buscar equipos");
  };

  const handleCreateTeam = () => {
    router.push("/teams/new");
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingState message="Cargando equipos..." />
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: "Mis Equipos",
          headerStyle: { backgroundColor: colors.light.background.primary },
          headerTintColor: colors.light.text.primary,
        }}
      />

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

          {teams.length > 0 ? (
            <View style={styles.teamsList}>
              <SectionHeader
                title={`${teams.length} ${teams.length === 1 ? "equipo" : "equipos"}`}
                icon="people"
                style={styles.sectionHeader}
              />
              {teams.map((team) => (
                <TeamCard
                  key={team.id}
                  {...team}
                  onPress={() => handleTeamPress(team.id)}
                />
              ))}
            </View>
          ) : (
            <EmptyState
              emoji="👥"
              title="No tienes equipos aún"
              message="Crea tu primer equipo o únete a uno existente"
            />
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    gap: spacing[5],
  },
  quickActions: {
    flexDirection: "row",
    gap: spacing[3],
  },
  teamsList: {
    gap: spacing[4],
  },
  sectionHeader: {
    paddingHorizontal: 0,
  },
});
