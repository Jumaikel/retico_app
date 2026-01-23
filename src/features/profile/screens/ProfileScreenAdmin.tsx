/**
 * Profile Screen - Admin
 * Pantalla de perfil para usuarios administradores
 */

import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
} from "react-native";
import { Bell, Shield, Lock, HelpCircle, Camera } from "lucide-react-native";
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
import { Button } from "@/components/ui/Button";
import { useUpdateProfilePicture } from "../hooks/useUpdateProfilePicture";
import { AuthProvider } from "@/types/enums/UserRole";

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
  const {
    pickAndUploadImage,
    removeProfilePicture,
    isUploading,
    error: uploadError,
  } = useUpdateProfilePicture();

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
  const initials =
    user.firstName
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

  const handleChangeProfilePicture = async () => {
    Alert.alert(
      "Foto de perfil",
      user.profilePicture ? "¿Qué deseas hacer?" : "Selecciona una foto",
      [
        {
          text: "Cambiar foto",
          onPress: async () => {
            try {
              const success = await pickAndUploadImage();
              if (success) {
                Alert.alert(
                  "Éxito",
                  "Foto de perfil actualizada correctamente",
                );
              }
              // Si es false, significa que se canceló la selección (no mostrar nada)
            } catch (err) {
              Alert.alert("Error", "No se pudo actualizar la foto de perfil");
            }
          },
        },
        ...(user.profilePicture
          ? [
              {
                text: "Eliminar foto",
                style: "destructive" as const,
                onPress: async () => {
                  try {
                    const success = await removeProfilePicture();
                    if (success) {
                      Alert.alert("Éxito", "Foto de perfil eliminada");
                    }
                  } catch (err) {
                    Alert.alert(
                      "Error",
                      "No se pudo eliminar la foto de perfil",
                    );
                  }
                },
              },
            ]
          : []),
        {
          text: "Cancelar",
          style: "cancel" as const,
        },
      ],
    );
  };

  const isLocalUser = user.authProvider === AuthProvider.LOCAL;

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
            user.roleId === 3 ? "Administrador Sistema" : "Administrador Cancha"
          }
          memberSince={`Miembro desde ${memberSince}`}
          profilePicture={user.profilePicture}
          isLocalUser={isLocalUser}
          onChangePhoto={handleChangeProfilePicture}
        />

        <ProfileSection title="Información personal" style={styles.section}>
          <View style={styles.infoContainer}>
            <InfoRowItem label="Nombre" value={user.firstName} />
            {user.lastName && (
              <InfoRowItem label="Apellido" value={user.lastName} />
            )}
            <InfoRowItem label="Email" value={user.email} />
            {user.phone && <InfoRowItem label="Teléfono" value={user.phone} />}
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

        {user.profilePicture && !isLocalUser && (
          <ProfileSection
            title="Foto de perfil (solo lectura)"
            style={styles.section}
          >
            <View style={styles.infoContainer}>
              <InfoRowItem label="URL" value={user.profilePicture} />
              <Text style={styles.readOnlyNote}>
                La foto de perfil de cuentas {user.authProvider} no se puede
                cambiar desde aquí
              </Text>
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
    backgroundColor: colors.light.background.primary,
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
  profilePictureContainer: {
    alignItems: "center",
    paddingVertical: spacing[5],
    paddingHorizontal: spacing[4],
    gap: spacing[4],
  },
  profilePictureWrapper: {
    position: "relative",
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.light.background.secondary,
    borderWidth: 3,
    borderColor: colors.light.border.light,
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.brand.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.light.surface.primary,
  },
  noProfilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.light.background.secondary,
    borderWidth: 2,
    borderColor: colors.light.border.medium,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing[2],
  },
  noProfilePictureText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },
  changePhotoButton: {
    minWidth: 200,
  },
  errorText: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
    textAlign: "center",
  },
  readOnlyNote: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    fontStyle: "italic",
    marginTop: spacing[2],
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
