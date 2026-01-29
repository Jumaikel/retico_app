/**
 * Profile Screen
 * Pantalla de perfil universal para todos los roles de usuario
 */

import React, { useState } from "react";
import { ScrollView, View, Text, StyleSheet, Alert } from "react-native";
import { Bell, Shield, Lock, HelpCircle, Heart } from "lucide-react-native";
import { useRouter } from "expo-router";
import { colors, spacing, typography } from "@/styles/theme";
import {
  AdminIdentityCard,
  SettingsMenuSection,
  DangerOutlineButton,
  SubscriptionCard,
} from "../components/AdminProfileComponents";
import { NotificationBadge } from "@/components/ui/NotificationBadge";
import { useUnreadNotificationsCount } from "@/features/notifications/hooks/useNotifications";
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

interface ProfileScreenProps {
  onPressLogout?: () => void;
  onPressMyReservations?: () => void;
  onPressFavorites?: () => void;
}

export default function ProfileScreen({
  onPressLogout,
  onPressMyReservations,
  onPressFavorites,
}: ProfileScreenProps) {
  const router = useRouter();
  const { user, authUser } = useAuthStore();
  const {
    pickAndUploadImage,
    removeProfilePicture,
    isUploading,
    error: uploadError,
  } = useUpdateProfilePicture();

  // Hook para obtener suscripción activa
  const {
    data: subscriptionData,
    isLoading: isLoadingSubscription,
    error: subscriptionError,
  } = useActiveSubscription(user?.id);

  // Hook para obtener contador de notificaciones no leídas
  const { data: unreadCount = 0 } = useUnreadNotificationsCount(user?.id);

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
    {
      icon: Heart,
      label: "Mis Favoritos",
      onPress: onPressFavorites || (() => {}),
    },
    {
      icon: Bell,
      label: "Notificaciones",
      onPress: () => router.push("/(app)/notifications"),
      badge: unreadCount > 0 ? <NotificationBadge count={unreadCount} size="small" /> : undefined,
    },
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

  const handleEditPress = () => {
    // Inicializar valores de edición con datos actuales
    setEditedFirstName(user.firstName);
    setEditedLastName(user.lastName || "");
    setEditedPhone(user.phone || "");

    // Cargar código de país
    if (user.countryCode) {
      // Remover el "+" si existe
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
    // Validaciones
    if (!editedFirstName.trim()) {
      Alert.alert("Error", "El nombre es requerido");
      return;
    }

    try {
      setIsSaving(true);

      // Guardar teléfono y código de país por separado
      const phoneNumber = editedPhone.trim() || null;
      const countryCodeValue = phoneNumber ? `+${phoneCode}` : null;

      // Actualizar en base de datos
      await usersRepo.update(user.id, {
        firstName: editedFirstName.trim(),
        lastName: editedLastName.trim() || null,
        phone: phoneNumber,
        countryCode: countryCodeValue,
      });

      // Actualizar store local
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
    } catch (err: any) {
      console.error("Error al actualizar perfil:", err);
      Alert.alert("Error", "No se pudo actualizar la información");
    } finally {
      setIsSaving(false);
    }
  };

  // Helper para generar las características del plan
  const getPlanFeatures = (): string[] => {
    if (!subscriptionData) return [];

    const { plan, limits } = subscriptionData;
    const features: string[] = [];

    // Características basadas en límites
    if (limits) {
      // Canchas
      if (limits.maxCourts !== null && limits.maxCourts !== undefined) {
        if (limits.maxCourts === 0) {
          features.push("Canchas ilimitadas");
        } else {
          features.push(
            `Hasta ${limits.maxCourts} ${limits.maxCourts === 1 ? "cancha" : "canchas"}`,
          );
        }
      }

      // Anuncios
      if (limits.showAds === YesNo.NO) {
        features.push("Sin anuncios");
      }

      // Equipos
      /*if (limits.maxTeams !== null && limits.maxTeams !== undefined) {
        if (limits.maxTeams === 0) {
          features.push("Equipos ilimitados");
        } else {
          features.push(
            `Hasta ${limits.maxTeams} ${limits.maxTeams === 1 ? "equipo" : "equipos"}`,
          );
        }
      }*/
    }

    // Características generales según precio
    if (plan.price > 0) {
      features.push("Soporte prioritario");
      features.push("Reportes avanzados");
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
          badgeLabel={
            user.roleId === 2
              ? "Administrador Cancha"
              : user.roleId === 1
                ? "Jugador"
                : "Otro"
          }
          memberSince={`Miembro desde ${memberSince}`}
          profilePicture={user.profilePicture}
          isLocalUser={isLocalUser}
          onChangePhoto={handleChangeProfilePicture}
        />

        {/* Tarjeta de Suscripción */}
        {isLoadingSubscription ? (
          <View style={styles.subscriptionLoadingContainer}>
            <LoadingState message="Cargando suscripción..." />
          </View>
        ) : subscriptionData ? (
          <SubscriptionCard
            planName={subscriptionData.plan.name}
            price={subscriptionData.plan.price}
            statusLabel={subscriptionData.subscription.status}
            features={getPlanFeatures()}
            endDate={subscriptionData.subscription.endDate}
            onManagePlan={() => {
              Alert.alert(
                "Administrar Plan",
                "Esta funcionalidad estará disponible próximamente",
              );
            }}
            variant={user.roleId === 2 ? "admin" : "player"}
          />
        ) : null}

        <ProfileSection title="Información personal" style={styles.section}>
          <View style={styles.infoContainer}>
            {isEditing ? (
              <>
                {/* Modo edición */}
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

                {/* Botones de edición */}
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
                {/* Modo vista */}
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
          <DangerOutlineButton label="Cerrar sesión" onPress={onPressLogout} />
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>ReTico v1.0.0</Text>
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
  subscriptionLoadingContainer: {
    marginHorizontal: spacing[3],
    marginTop: spacing[3],
    paddingVertical: spacing[8],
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
  editButtonsContainer: {
    flexDirection: "row",
    gap: spacing[5],
    justifyContent: "flex-end",
  },
  editButton: {
    flex: 1,
  },
});
