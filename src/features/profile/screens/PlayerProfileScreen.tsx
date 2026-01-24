/**
 * PlayerProfileScreen
 * Pantalla de perfil para usuarios jugadores (PLAYER role)
 * Replica la misma UI del Admin Profile pero con colores azules
 */

import React, { useState } from "react";
import { ScrollView, View, Text, StyleSheet, Alert } from "react-native";
import { Bell, Shield, Lock, HelpCircle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import {
  AdminIdentityCard,
  SettingsMenuSection,
  DangerOutlineButton,
  SubscriptionCard,
} from "../components/AdminProfileComponents";
import {
  ProfileSection,
  InfoRowItem,
  EditableInfoRowItem,
} from "../components/ProfileSharedComponents";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { useUpdateProfilePicture } from "../hooks/useUpdateProfilePicture";
import { useActiveSubscription } from "../hooks/useActiveSubscription";
import { AuthProvider, YesNo } from "@/types/enums/UserRole";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import { CountryCode } from "react-native-country-picker-modal";
import { LoadingState } from "@/components/ui/LoadingState";

const usersRepo = new UsersRepositoryImpl();

interface PlayerProfileScreenProps {
  onPressLogout?: () => void;
}

export function PlayerProfileScreen({
  onPressLogout,
}: PlayerProfileScreenProps) {
  const { user, logout } = useAuthStore();
  const { pickAndUploadImage, removeProfilePicture } =
    useUpdateProfilePicture();

  // Hook para obtener suscripción activa
  const { data: subscriptionData, isLoading: isLoadingSubscription } =
    useActiveSubscription(user?.id);

  // Estado para edición
  const [isEditing, setIsEditing] = useState(false);
  const [editedFirstName, setEditedFirstName] = useState("");
  const [editedLastName, setEditedLastName] = useState("");
  const [editedPhone, setEditedPhone] = useState("");
  const [phoneCode, setPhoneCode] = useState("506");
  const [iso2, setIso2] = useState<CountryCode>("CR");
  const [isSaving, setIsSaving] = useState(false);

  // Si no hay usuario logueado, mostrar mensaje
  if (!user) {
    return (
      <View style={styles.container}>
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
            } catch {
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
                  } catch {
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

  const handleEditPress = () => {
    setEditedFirstName(user.firstName);
    setEditedLastName(user.lastName || "");
    setEditedPhone(user.phone || "");

    if (user.countryCode) {
      const code = user.countryCode.startsWith("+")
        ? user.countryCode.substring(1)
        : user.countryCode;
      setPhoneCode(code);
    }

    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedFirstName("");
    setEditedLastName("");
    setEditedPhone("");
    setPhoneCode("506");
    setIso2("CR");
  };

  const handleSaveEdit = async () => {
    if (!editedFirstName.trim()) {
      Alert.alert("Error", "El nombre es requerido");
      return;
    }

    try {
      setIsSaving(true);

      const phoneNumber = editedPhone.trim() || null;
      const countryCodeValue = phoneNumber ? `+${phoneCode}` : null;

      await usersRepo.update(user.id, {
        firstName: editedFirstName.trim(),
        lastName: editedLastName.trim() || null,
        phone: phoneNumber,
        countryCode: countryCodeValue,
      });

      const { setUser } = useAuthStore.getState();
      setUser({
        ...user,
        firstName: editedFirstName.trim(),
        lastName: editedLastName.trim() || null,
        phone: phoneNumber,
        countryCode: countryCodeValue,
      });

      setIsEditing(false);
      Alert.alert("Éxito", "Información actualizada correctamente");
    } catch {
      Alert.alert("Error", "No se pudo actualizar la información");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Cerrar sesión", "¿Estás seguro que deseas cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesión",
        style: "destructive",
        onPress: async () => {
          if (onPressLogout) {
            onPressLogout();
          } else {
            await logout();
          }
        },
      },
    ]);
  };

  // Helper para generar las características del plan
  const getPlanFeatures = (): string[] => {
    if (!subscriptionData) return [];

    const { limits } = subscriptionData;
    const features: string[] = [];

    if (limits) {
      if (limits.showAds === YesNo.NO) {
        features.push("Sin anuncios");
      } else {
        features.push("Con anuncios");
      }

      if (limits.maxTeams !== null && limits.maxTeams !== undefined) {
        if (limits.maxTeams === 0) {
          features.push("Equipos ilimitados");
        } else {
          features.push(
            `Hasta ${limits.maxTeams} ${limits.maxTeams === 1 ? "equipo" : "equipos"}`,
          );
        }
      }
    }

    return features;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AdminIdentityCard
          initials={initials}
          fullName={fullName}
          badgeLabel="Jugador"
          memberSince={`Miembro desde ${memberSince}`}
          profilePicture={user.profilePicture}
          isLocalUser={isLocalUser}
          onChangePhoto={handleChangeProfilePicture}
        />

        {/* Tarjeta de Suscripción - Variante Player (azul) */}
        {isLoadingSubscription ? (
          <View style={styles.subscriptionLoadingContainer}>
            <LoadingState message="Cargando suscripción..." />
          </View>
        ) : subscriptionData ? (
          <SubscriptionCard
            planName={subscriptionData.plan.name}
            price={subscriptionData.plan.price}
            statusLabel="Activo"
            features={getPlanFeatures()}
            endDate={subscriptionData.subscription.endDate}
            variant="player"
            onManagePlan={() => {
              Alert.alert(
                "Administrar Plan",
                "Esta funcionalidad estará disponible próximamente",
              );
            }}
          />
        ) : null}

        <ProfileSection title="Información personal" style={styles.section}>
          <View style={styles.infoContainer}>
            {isEditing ? (
              <>
                <EditableInfoRowItem
                  label="Nombre *"
                  value={editedFirstName}
                  onChangeText={setEditedFirstName}
                  placeholder="Ingresa tu nombre"
                />

                <EditableInfoRowItem
                  label="Apellido"
                  value={editedLastName}
                  onChangeText={setEditedLastName}
                  placeholder="Ingresa tu apellido"
                />

                <PhoneInputWithCountry
                  value={editedPhone}
                  onChangeText={setEditedPhone}
                  defaultCountry={iso2}
                  defaultCallingCode={phoneCode}
                  onChangeCallingCode={setPhoneCode}
                  onChangeCountryCode={setIso2}
                />

                <InfoRowItem label="Email" value={user.email} />
                {user.registeredAt && (
                  <InfoRowItem
                    label="Fecha de registro"
                    value={new Date(user.registeredAt).toLocaleDateString(
                      "es-ES",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  />
                )}

                <View style={styles.editButtonsContainer}>
                  <Button
                    variant="outline"
                    onPress={handleCancelEdit}
                    disabled={isSaving}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="primary"
                    onPress={handleSaveEdit}
                    disabled={isSaving}
                  >
                    {isSaving ? "Guardando..." : "Guardar"}
                  </Button>
                </View>
              </>
            ) : (
              <>
                <InfoRowItem label="Nombre" value={user.firstName} />
                {user.lastName && (
                  <InfoRowItem label="Apellido" value={user.lastName} />
                )}
                <InfoRowItem label="Email" value={user.email} />
                {user.phone && (
                  <InfoRowItem
                    label="Teléfono"
                    value={`${user.countryCode || ""} ${user.phone}`.trim()}
                  />
                )}
                {user.registeredAt && (
                  <InfoRowItem
                    label="Fecha de registro"
                    value={new Date(user.registeredAt).toLocaleDateString(
                      "es-ES",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  />
                )}
                <View style={styles.editButtonContainer}>
                  <DangerOutlineButton
                    label="Editar información"
                    onPress={handleEditPress}
                  />
                </View>
              </>
            )}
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
          <DangerOutlineButton label="Cerrar sesión" onPress={handleLogout} />
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>ReTico Player v1.0.0</Text>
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
  subscriptionLoadingContainer: {
    marginHorizontal: spacing[3],
    marginTop: spacing[3],
    paddingVertical: spacing[8],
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
  editButtonsContainer: {
    flexDirection: "row",
    gap: spacing[5],
    justifyContent: "flex-end",
  },
});
