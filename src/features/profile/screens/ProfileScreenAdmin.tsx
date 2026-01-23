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
import { useAuthStore } from "@/store/authStore";
import { Badge } from "@/components/ui/Badge";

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
  const { user, authUser } = useAuthStore();

  // Si no hay usuario logueado, mostrar mensaje
  if (!user) {
    return (
      <View style={styles.container}>
        <AdminProfileHeaderBar
          title="Mi Perfil"
          onPressSettings={onPressSettings}
        />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay usuario logueado</Text>
        </View>
      </View>
    );
  }

  // Obtener iniciales del nombre
  const initials = user.firstName
    .split(" ")
    .map((w) => w[0])
    .join("") + (user.lastName ? user.lastName[0] : "");

  const fullName = `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`;

  // Formatear fecha de registro
  const memberSince = user.registeredAt
    ? new Date(user.registeredAt).toLocaleDateString("es-ES", {
        month: "long",
        year: "numeric",
      })
    : "Reciente";

  const settingsItems = [
    { icon: Bell, label: "Notificaciones", onPress: () => {} },
    { icon: Shield, label: "Privacidad", onPress: () => {} },
    { icon: Lock, label: "Seguridad", onPress: () => {} },
    { icon: HelpCircle, label: "Ayuda y soporte", onPress: () => {} },
  ];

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
          fullName={fullName}
          badgeLabel={
            user.roleId === 3
              ? "Administrador Sistema"
              : "Administrador Cancha"
          }
          memberSince={`Miembro desde ${memberSince}`}
        />

        <ProfileSection title="Información personal" style={styles.section}>
          <View style={styles.infoContainer}>
            <InfoRowItem label="Nombre" value={user.firstName} />
            {user.lastName && (
              <InfoRowItem label="Apellido" value={user.lastName} />
            )}
            <InfoRowItem label="Email" value={user.email} tone="info" />
            {user.emailVerified && (
              <View style={styles.badgeRow}>
                <Text style={styles.badgeLabel}>Estado del email:</Text>
                <Badge
                  variant={user.emailVerified === "SI" ? "success" : "warning"}
                  size="sm"
                >
                  {user.emailVerified === "SI" ? "Verificado" : "No verificado"}
                </Badge>
              </View>
            )}
            {user.phone && (
              <InfoRowItem
                label="Teléfono"
                value={user.phone}
                tone="success"
              />
            )}
            {user.authProvider && (
              <InfoRowItem
                label="Proveedor de autenticación"
                value={user.authProvider}
              />
            )}
            {user.authUid && (
              <InfoRowItem
                label="ID de autenticación"
                value={user.authUid.substring(0, 20) + "..."}
                tone="info"
              />
            )}
            <InfoRowItem
              label="Estado de la cuenta"
              value={user.active === "SI" ? "Activa" : "Inactiva"}
              tone={user.active === "SI" ? "success" : "error"}
            />
            {user.registeredAt && (
              <InfoRowItem
                label="Fecha de registro"
                value={new Date(user.registeredAt).toLocaleDateString("es-ES", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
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

        {user.profilePicture && (
          <ProfileSection title="Foto de perfil" style={styles.section}>
            <View style={styles.infoContainer}>
              <InfoRowItem label="URL" value={user.profilePicture} />
            </View>
          </ProfileSection>
        )}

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
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingVertical: spacing[2],
  },
  badgeLabel: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  statsContainer: {
    flexDirection: "row",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing[6],
  },
  emptyText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: "center",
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
