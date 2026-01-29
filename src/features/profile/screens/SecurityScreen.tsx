/**
 * Security Screen
 * Pantalla de seguridad para gestión de contraseña, sesiones y cuenta
 */

import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Lock, Smartphone, AlertTriangle } from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import {
  ProfileSection,
  ProfileMenuItem,
} from "../components/ProfileSharedComponents";
import { DangerOutlineButton } from "../components/AdminProfileComponents";
import { useAuthStore } from "@/store/authStore";
import { AuthProvider } from "@/types/enums/UserRole";
import {
  useChangePassword,
  useActiveSessions,
  useDeleteAccount,
} from "../hooks";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function SecurityScreen() {
  const { user } = useAuthStore();

  // Estado para cambio de contraseña
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Hooks
  const { changePassword, isLoading: isChangingPasswordLoading } =
    useChangePassword();
  const {
    sessions,
    isLoading: isLoadingSessions,
    signOutAllDevices,
  } = useActiveSessions();
  const { deleteAccount, isLoading: isDeletingAccount } = useDeleteAccount();

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay usuario logueado</Text>
        </View>
      </View>
    );
  }

  const isLocalUser = user.authProvider === AuthProvider.LOCAL;

  const handleChangePassword = async () => {
    // Validaciones
    if (!currentPassword.trim()) {
      Alert.alert("Error", "Ingresa tu contraseña actual");
      return;
    }
    if (!newPassword.trim()) {
      Alert.alert("Error", "Ingresa una nueva contraseña");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Error", "La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    try {
      await changePassword({
        currentPassword,
        newPassword,
      });

      Alert.alert("Éxito", "Contraseña actualizada correctamente", [
        {
          text: "OK",
          onPress: () => {
            setIsChangingPassword(false);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error.message || "No se pudo cambiar la contraseña");
    }
  };

  const handleCancelChangePassword = () => {
    setIsChangingPassword(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleOpenChangePassword = () => {
    if (!isLocalUser) {
      Alert.alert(
        "No disponible",
        `Esta cuenta utiliza ${user.authProvider}. Administra tu contraseña desde la configuración de ${user.authProvider}.`,
      );
      return;
    }
    setIsChangingPassword(true);
  };

  const handleSignOutAllDevices = () => {
    Alert.alert(
      "Cerrar sesión en todos los dispositivos",
      "¿Estás seguro que deseas cerrar sesión en todos tus dispositivos? Tendrás que volver a iniciar sesión en este dispositivo.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Cerrar sesión",
          style: "destructive",
          onPress: async () => {
            try {
              await signOutAllDevices();
              Alert.alert(
                "Éxito",
                "Se cerraron las sesiones en todos los dispositivos",
              );
              // El usuario será redirigido al login automáticamente
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.message || "No se pudieron cerrar las sesiones",
              );
            }
          },
        },
      ],
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Eliminar cuenta",
      "Esta acción desactivará tu cuenta. Tus datos serán preservados pero no podrás acceder a la aplicación. ¿Deseas continuar?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar cuenta",
          style: "destructive",
          onPress: () => {
            // Segunda confirmación
            Alert.alert(
              "¿Estás completamente seguro?",
              "Esta acción no se puede deshacer fácilmente. Deberás contactar a soporte para reactivar tu cuenta.",
              [
                {
                  text: "Cancelar",
                  style: "cancel",
                },
                {
                  text: "Sí, eliminar",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      await deleteAccount();
                      Alert.alert(
                        "Cuenta eliminada",
                        "Tu cuenta ha sido desactivada correctamente",
                      );
                      // El usuario será redirigido al login automáticamente
                    } catch (error: any) {
                      Alert.alert(
                        "Error",
                        error.message || "No se pudo eliminar la cuenta",
                      );
                    }
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sección: Contraseña */}
        <ProfileSection
          title="Contraseña y autenticación"
          style={styles.section}
        >
          {!isChangingPassword ? (
            <View style={styles.menuSection}>
              <ProfileMenuItem
                icon={Lock}
                label="Cambiar contraseña"
                onPress={handleOpenChangePassword}
              />
            </View>
          ) : (
            <View style={styles.changePasswordContainer}>
              <Input
                label="Contraseña actual"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                placeholder="Ingresa tu contraseña actual"
                autoCapitalize="none"
              />
              <Input
                label="Nueva contraseña"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                placeholder="Mínimo 6 caracteres"
                autoCapitalize="none"
              />
              <Input
                label="Confirmar contraseña"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                placeholder="Repite la nueva contraseña"
                autoCapitalize="none"
              />

              <View style={styles.changePasswordButtons}>
                <View style={{ flex: 1 }}>
                  <Button
                    variant="outline"
                    onPress={handleCancelChangePassword}
                    disabled={isChangingPasswordLoading}
                  >
                    Cancelar
                  </Button>
                </View>
                <View style={{ flex: 1 }}>
                  <Button
                    variant="primary"
                    onPress={handleChangePassword}
                    disabled={isChangingPasswordLoading}
                  >
                    {isChangingPasswordLoading ? "Guardando..." : "Guardar"}
                  </Button>
                </View>
              </View>
            </View>
          )}
        </ProfileSection>

        {/* Sección: Sesiones activas */}
        <ProfileSection title="Sesiones activas" style={styles.section}>
          <View style={styles.sessionsContainer}>
            {isLoadingSessions ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.brand.primary} />
                <Text style={styles.loadingText}>Cargando sesiones...</Text>
              </View>
            ) : (
              <>
                <View style={styles.sessionInfo}>
                  <Smartphone size={20} color={colors.light.text.secondary} />
                  <Text style={styles.sessionInfoText}>
                    {sessions && sessions.length > 0
                      ? `Tienes ${sessions.length} sesión(es) activa(s)`
                      : "No hay sesiones activas"}
                  </Text>
                </View>

                <DangerOutlineButton
                  label="Cerrar sesión en todos los dispositivos"
                  onPress={handleSignOutAllDevices}
                />
              </>
            )}
          </View>
        </ProfileSection>

        {/* Sección: Zona peligrosa */}
        <ProfileSection title="Zona peligrosa" style={styles.section}>
          <Card style={styles.dangerZone}>
            <View style={styles.dangerHeader}>
              <AlertTriangle size={24} color={colors.semantic.error.main} />
              <View style={{ flex: 1 }}>
                <Text style={styles.dangerTitle}>Eliminar cuenta</Text>
                <Text style={styles.dangerDescription}>
                  Esta acción desactivará tu cuenta permanentemente. Tus datos
                  serán preservados pero no podrás acceder a la aplicación.
                </Text>
              </View>
            </View>

            <DangerOutlineButton
              label={isDeletingAccount ? "Eliminando..." : "Eliminar mi cuenta"}
              onPress={handleDeleteAccount}
              style={{ marginTop: spacing[4] }}
            />
          </Card>
        </ProfileSection>

        <View style={styles.bottomSpacing} />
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
  menuSection: {
    overflow: "hidden",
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
  changePasswordContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    gap: spacing[4],
  },
  changePasswordButtons: {
    flexDirection: "row",
    gap: spacing[3],
    marginTop: spacing[2],
  },
  sessionsContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    gap: spacing[4],
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[3],
    paddingVertical: spacing[4],
  },
  loadingText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  sessionInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[2],
  },
  sessionInfoText: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
  },
  dangerZone: {
    marginHorizontal: spacing[3],
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.semantic.error.light,
    backgroundColor: colors.semantic.error.bg,
  },
  dangerHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  dangerTitle: {
    ...typography.variants.h6,
    color: colors.semantic.error.dark,
    marginBottom: spacing[2],
  },
  dangerDescription: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
  },
  bottomSpacing: {
    height: spacing[6],
  },
});
