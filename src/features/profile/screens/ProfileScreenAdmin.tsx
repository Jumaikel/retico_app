/**
 * Profile Screen - Admin
 * Pantalla de perfil para usuarios administradores
 */

import React from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";
import { Bell, Shield, Lock, HelpCircle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import {
  AdminProfileHeaderBar,
  AdminIdentityCard,
  AdminPlanCard,
  StatMiniCard,
  SettingsMenuSection,
  DangerOutlineButton,
} from "../components/AdminProfileComponents";
import {
  ProfileSection,
  InfoRowItem,
} from "../components/ProfileSharedComponents";
import { AdminProfile } from "../types";

interface ProfileScreenAdminProps {
  onPressSettings?: () => void;
  onPressLogout?: () => void;
  onPressMyReservations?: () => void;
}

export default function ProfileScreenAdmin({
  onPressSettings,
  onPressLogout,
  onPressMyReservations,
}: ProfileScreenAdminProps) {
  // Mock data - En producción vendría del backend o store
  const profile: AdminProfile = {
    fullName: "Juan Delgado",
    email: "juan.delgado@empresa.com",
    phone: "8888-8888",
    businessName: "Canchas El Sol",
    location: "San José, Costa Rica",
    memberSince: "Enero 2025",
    stats: {
      courts: 4,
      reservations: 127,
      rating: 4.9,
    },
    plan: {
      name: "Premium",
      status: "Activo",
      features: [
        "Canchas ilimitadas",
        "Reportes avanzados",
        "Soporte prioritario",
      ],
      validUntil: "06 Febrero 2026",
    },
  };

  const settingsItems = [
    { icon: Bell, label: "Notificaciones", onPress: () => {} },
    { icon: Shield, label: "Privacidad", onPress: () => {} },
    { icon: Lock, label: "Seguridad", onPress: () => {} },
    { icon: HelpCircle, label: "Ayuda y soporte", onPress: () => {} },
  ];

  const initials = profile.fullName
    .split(" ")
    .map((w) => w[0])
    .join("");

  return (
    <View style={styles.container}>
      <AdminProfileHeaderBar
        title="Mi Perfil"
        onPressSettings={onPressSettings}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AdminIdentityCard
          initials={initials}
          fullName={profile.fullName}
          badgeLabel="Administrador Verificado"
          memberSince={`Miembro desde ${profile.memberSince}`}
        />

        <AdminPlanCard
          planName={profile.plan.name}
          statusLabel={profile.plan.status}
          features={profile.plan.features}
          validUntil={profile.plan.validUntil}
          onManagePlan={() => {}}
        />

        <ProfileSection title="Información personal" style={styles.section}>
          <View style={styles.infoContainer}>
            <InfoRowItem label="Nombre completo" value={profile.fullName} />
            <InfoRowItem label="Email" value={profile.email} tone="info" />
            {profile.phone && (
              <InfoRowItem
                label="Teléfono"
                value={profile.phone}
                tone="success"
              />
            )}
            <View style={styles.editButtonContainer}>
              <DangerOutlineButton
                label="Editar información"
                onPress={() => {}}
              />
            </View>
          </View>
        </ProfileSection>

        <ProfileSection title="Información del negocio" style={styles.section}>
          <View style={styles.infoContainer}>
            {profile.businessName && (
              <InfoRowItem
                label="Nombre del negocio"
                value={profile.businessName}
              />
            )}
            {profile.location && (
              <InfoRowItem
                label="Ubicación principal"
                value={profile.location}
              />
            )}
          </View>
        </ProfileSection>

        <ProfileSection title="Estadísticas" style={styles.section}>
          <View style={styles.statsContainer}>
            <StatMiniCard
              value={profile.stats.courts}
              label="Canchas"
              tone="blue"
            />
            <StatMiniCard
              value={profile.stats.reservations}
              label="Reservas"
              tone="green"
            />
            <StatMiniCard
              value={profile.stats.rating}
              label="Rating"
              tone="purple"
            />
          </View>
        </ProfileSection>

        <SettingsMenuSection
          title="Configuración"
          items={settingsItems}
          style={styles.section}
        />

        <View style={styles.logoutContainer}>
          <DangerOutlineButton label="Cerrar sesión" onPress={onPressLogout} />
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>ReTico Admin v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.surface.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  section: {
    marginTop: spacing[4],
  },
  infoContainer: {
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  editButtonContainer: {
    marginTop: spacing[2],
  },
  statsContainer: {
    flexDirection: "row",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  logoutContainer: {
    marginHorizontal: spacing[3],
    marginTop: spacing[4],
  },
  versionContainer: {
    alignItems: "center",
    marginTop: spacing[6],
  },
  versionText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },
});
