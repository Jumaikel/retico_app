/**
 * PlayerProfileScreen
 * Pantalla de perfil del jugador (PLAYER role)
 *
 * Features:
 * - Header con avatar, nombre, fecha registro y rating
 * - Stats: Reservas, Equipos, Partidos
 * - Shortcut a "Mis Equipos"
 * - Información de contacto (email, teléfono, ubicación)
 * - Deportes favoritos (chips)
 * - Acciones: Configuración, Reseñas, Logros, Cerrar sesión
 *
 * Sin NativeWind - usa StyleSheet + tokens del Theme
 * Sin backend - usa mocks basados en entidades
 *
 * TODO: Conectar con servicios reales (ver usePlayerProfile.ts)
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import {
  Settings,
  Star,
  Trophy,
  LogOut,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Users,
  Target,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { usePlayerProfile } from "../hooks/usePlayerProfile";
import {
  PlayerProfileHeaderCard,
  PlayerStatsRow,
  PlayerTeamsShortcutCard,
  PlayerContactInfoCard,
  PlayerFavoriteSportsCard,
  PlayerActionItem,
} from "../components/player";

interface PlayerProfileScreenProps {
  onPressTeams?: () => void;
  onPressSettings?: () => void;
  onPressReviews?: () => void;
  onPressAchievements?: () => void;
  onPressLogout?: () => void;
}

export function PlayerProfileScreen({
  onPressTeams,
  onPressSettings,
  onPressReviews,
  onPressAchievements,
  onPressLogout,
}: PlayerProfileScreenProps) {
  const router = useRouter();
  const {
    user,
    fullName,
    initials,
    favoriteSports,
    stats,
    ratingValue,
    memberSinceLabel,
    achievementsNewCount,
    loading,
  } = usePlayerProfile();

  // Handlers con navegación por defecto
  const handlePressTeams = () => {
    if (onPressTeams) {
      onPressTeams();
    } else {
      router.push("/teams");
    }
  };

  const handlePressSettings = () => {
    if (onPressSettings) {
      onPressSettings();
    } else {
      router.push("/(app)/settings");
    }
  };

  const handlePressReviews = () => {
    if (onPressReviews) {
      onPressReviews();
    } else {
      // TODO: Implementar navegación a reviews
      console.log("Navigate to reviews");
    }
  };

  const handlePressAchievements = () => {
    if (onPressAchievements) {
      onPressAchievements();
    } else {
      // TODO: Implementar navegación a achievements
      console.log("Navigate to achievements");
    }
  };

  const handlePressLogout = () => {
    if (onPressLogout) {
      onPressLogout();
    } else {
      router.push("/(app)/logout");
    }
  };

  // TODO: Manejar loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando perfil...</Text>
      </View>
    );
  }

  const location = user.phone
    ? `${user.countryCode || ""} San José, Costa Rica`
    : "San José, Costa Rica";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header Card */}
      <PlayerProfileHeaderCard
        avatarUrl={user.profilePicture}
        initials={initials}
        fullName={fullName}
        memberSince={memberSinceLabel}
        rating={ratingValue}
      />

      {/* Stats Row */}
      <PlayerStatsRow
        stats={stats}
        icons={{
          reservations: Calendar,
          teams: Users,
          matches: Target,
        }}
      />

      {/* Mis Equipos Shortcut */}
      <PlayerTeamsShortcutCard
        teamsCount={stats.teams}
        onPress={handlePressTeams}
      />

      {/* Información de Contacto */}
      <PlayerContactInfoCard
        email={user.email}
        phone={user.phone}
        location={location}
        icons={{
          email: Mail,
          phone: Phone,
          location: MapPin,
        }}
      />

      {/* Deportes Favoritos */}
      <PlayerFavoriteSportsCard sports={favoriteSports} />

      {/* Acciones */}
      <View style={styles.actionsSection}>
        <Text style={styles.actionsTitle}>Acciones</Text>
        <View style={styles.actionsCard}>
          <PlayerActionItem
            icon={Settings}
            label="Configuración"
            onPress={handlePressSettings}
          />
          <PlayerActionItem
            icon={Star}
            label="Mis reseñas"
            onPress={handlePressReviews}
          />
          <PlayerActionItem
            icon={Trophy}
            label="Logros"
            badge={
              achievementsNewCount > 0 ? `${achievementsNewCount}` : undefined
            }
            onPress={handlePressAchievements}
          />
          <PlayerActionItem
            icon={LogOut}
            label="Cerrar sesión"
            onPress={handlePressLogout}
            isDangerous
          />
        </View>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.secondary,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.secondary,
  },
  loadingText: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
  },
  actionsSection: {
    marginHorizontal: spacing[3],
    marginTop: spacing[4],
  },
  actionsTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
    paddingHorizontal: spacing[1],
  },
  actionsCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[6],
    overflow: "hidden",
  },
  bottomSpacer: {
    height: spacing[8],
  },
});
