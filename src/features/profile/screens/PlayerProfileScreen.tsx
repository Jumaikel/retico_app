/**
 * PlayerProfileScreen
 * Pantalla de perfil del jugador (PLAYER role)
 * Conectada a backend real (Supabase)
 *
 * Features:
 * - Header con avatar, nombre, fecha registro
 * - Información de contacto (email, teléfono)
 * - Plan y límites de suscripción
 * - Acciones: Editar perfil, Configuración, Soporte, Cerrar sesión
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Settings,
  LogOut,
  Mail,
  Phone,
  MapPin,
  Edit3,
  HelpCircle,
  CreditCard,
  AlertCircle,
  RefreshCw,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import { useAuthStore } from "@/store/authStore";
import { usePlayerProfile } from "../hooks/usePlayerProfile";
import { usePlayerSubscription } from "../hooks/usePlayerSubscription";
import {
  PlayerProfileHeaderCard,
  PlayerContactInfoCard,
  PlayerActionItem,
} from "../components/player";

export function PlayerProfileScreen() {
  const router = useRouter();
  const { logout } = useAuthStore();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    user,
    fullName,
    initials,
    memberSinceLabel,
    isLoading: isLoadingProfile,
    error: profileError,
    refetch: refetchProfile,
  } = usePlayerProfile();

  const {
    data: subscription,
    isLoading: isLoadingSubscription,
    error: subscriptionError,
    refetch: refetchSubscription,
  } = usePlayerSubscription();

  const isLoading = isLoadingProfile || isLoadingSubscription;
  const hasError = profileError || subscriptionError;

  // Refresh handler
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await Promise.all([refetchProfile(), refetchSubscription()]);
    setIsRefreshing(false);
  }, [refetchProfile, refetchSubscription]);

  // Navigation handlers
  const handlePressEditProfile = () => {
    router.push("/(app)/settings");
  };

  const handlePressSettings = () => {
    router.push("/(app)/settings");
  };

  const handlePressSupport = () => {
    router.push("/(app)/support");
  };

  const handlePressPlan = () => {
    router.push("/(app)/paywall");
  };

  const handlePressLogout = () => {
    Alert.alert("Cerrar sesión", "¿Estás seguro que deseas cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesión",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  // Loading state
  if (isLoading && !isRefreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={styles.loadingText}>Cargando perfil...</Text>
      </View>
    );
  }

  // Error state
  if (hasError && !user) {
    return (
      <View style={styles.centerContainer}>
        <AlertCircle size={48} color={colors.semantic.error.main} />
        <Text style={styles.errorTitle}>Error al cargar perfil</Text>
        <Text style={styles.errorMessage}>
          {profileError?.message ||
            subscriptionError?.message ||
            "Ocurrió un error inesperado"}
        </Text>
        <Pressable style={styles.retryButton} onPress={handleRefresh}>
          <RefreshCw size={20} color={colors.light.text.onPrimary} />
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  const location = user?.countryCode
    ? `${user.countryCode} Costa Rica`
    : "Costa Rica";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          colors={[colors.brand.primary]}
          tintColor={colors.brand.primary}
        />
      }
    >
      {/* Header Card */}
      <PlayerProfileHeaderCard
        avatarUrl={user?.profilePicture}
        initials={initials}
        fullName={fullName}
        memberSince={memberSinceLabel}
        rating={0}
      />

      {/* Botón Editar Perfil */}
      <Pressable
        style={styles.editProfileButton}
        onPress={handlePressEditProfile}
      >
        <Edit3 size={18} color={colors.brand.primary} />
        <Text style={styles.editProfileText}>Editar perfil</Text>
      </Pressable>

      {/* Información de Contacto */}
      <PlayerContactInfoCard
        email={user?.email || ""}
        phone={user?.phone || null}
        location={location}
        icons={{
          email: Mail,
          phone: Phone,
          location: MapPin,
        }}
      />

      {/* Plan y Suscripción */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Plan actual</Text>
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <CreditCard size={24} color={colors.brand.primary} />
            <View style={styles.planInfo}>
              <Text style={styles.planName}>
                {subscription?.planName || "Plan Gratuito"}
              </Text>
              <Text style={styles.planDescription}>
                {subscription?.hasAds ? "Con anuncios" : "Sin anuncios"}
                {subscription?.maxTeams !== null &&
                  ` • Máx. ${subscription?.maxTeams} equipos`}
              </Text>
            </View>
          </View>
          <Pressable style={styles.upgradePlanButton} onPress={handlePressPlan}>
            <Text style={styles.upgradePlanText}>
              {subscription?.isActive ? "Ver plan" : "Actualizar plan"}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Acciones */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acciones</Text>
        <View style={styles.actionsCard}>
          <PlayerActionItem
            icon={Settings}
            label="Configuración"
            onPress={handlePressSettings}
          />
          <PlayerActionItem
            icon={HelpCircle}
            label="Soporte"
            onPress={handlePressSupport}
          />
          <PlayerActionItem
            icon={LogOut}
            label="Cerrar sesión"
            onPress={handlePressLogout}
            isDangerous
          />
        </View>
      </View>

      {/* Spacer bottom */}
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
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.light.background.secondary,
    padding: spacing[4],
    gap: spacing[3],
  },
  loadingText: {
    fontSize: typography.fontSize.md,
    color: colors.light.text.secondary,
    marginTop: spacing[3],
  },
  errorTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  errorMessage: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
    textAlign: "center",
    maxWidth: 280,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    backgroundColor: colors.brand.primary,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: spacing[2],
    marginTop: spacing[2],
  },
  retryButtonText: {
    color: colors.light.text.onPrimary,
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
  },
  editProfileButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    backgroundColor: colors.light.background.primary,
    marginHorizontal: spacing[3],
    marginTop: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: spacing[3],
    borderWidth: 1,
    borderColor: colors.brand.primary,
  },
  editProfileText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.primary,
  },
  section: {
    marginHorizontal: spacing[3],
    marginTop: spacing[4],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
    paddingHorizontal: spacing[1],
  },
  planCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[3],
    padding: spacing[4],
    gap: spacing[4],
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  planInfo: {
    flex: 1,
    gap: spacing[1],
  },
  planName: {
    fontSize: typography.fontSize.md,
    fontWeight: "600",
    color: colors.light.text.primary,
  },
  planDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.light.text.secondary,
  },
  upgradePlanButton: {
    backgroundColor: colors.brand.primaryLight,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: spacing[2],
    alignSelf: "flex-start",
  },
  upgradePlanText: {
    fontSize: typography.fontSize.sm,
    fontWeight: "600",
    color: colors.brand.primary,
  },
  actionsCard: {
    backgroundColor: colors.light.background.primary,
    borderRadius: spacing[3],
    overflow: "hidden",
  },
  bottomSpacer: {
    height: spacing[8],
  },
});
