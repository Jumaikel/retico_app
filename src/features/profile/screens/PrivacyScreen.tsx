/**
 * Privacy Screen
 * Pantalla de privacidad con gestión de permisos y políticas
 */

import React, { useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Alert,
  Switch,
  Linking,
  AppState,
} from "react-native";
import {
  MapPin,
  Lock,
  MessageSquare,
  ShieldCheck,
  Info,
} from "lucide-react-native";
import { colors, spacing, typography } from "@/styles/theme";
import {
  ProfileSection,
  ProfileMenuItem,
} from "../components/ProfileSharedComponents";
import { useLocation } from "@/features/proposals/hooks/useLocation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function PrivacyScreen() {
  const {
    location,
    permissionStatus,
    isLoading,
    requestLocation,
    refreshLocation,
    isAvailable,
  } = useLocation();

  // Determinar si la ubicación está habilitada
  const isLocationEnabled = permissionStatus === "granted";

  // Verificar permiso cuando la app vuelve al foco
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active" && isAvailable) {
        // Refrescar el estado del permiso cuando la app vuelve al foco
        // Esto actualizará el permissionStatus automáticamente
        if (permissionStatus === "granted") {
          refreshLocation().catch(() => {
            // Si falla, el permiso probablemente fue revocado
            // El hook actualizará el estado automáticamente
          });
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isAvailable, permissionStatus, refreshLocation]);

  const handleToggleLocation = async () => {
    if (!isAvailable) {
      Alert.alert(
        "No disponible",
        "Los servicios de ubicación no están disponibles en este dispositivo.",
      );
      return;
    }

    if (isLocationEnabled) {
      // Si ya está habilitado, explicar que debe desactivarse desde configuración del sistema
      Alert.alert(
        "Desactivar ubicación",
        "Para desactivar los permisos de ubicación, ve a la configuración de tu dispositivo:\n\nAjustes > Aplicaciones > ReTico > Permisos > Ubicación",
        [
          {
            text: "Ir a ajustes",
            onPress: () => {
              Linking.openSettings();
            },
          },
          {
            text: "Cancelar",
            style: "cancel",
          },
        ],
      );
    } else if (permissionStatus === "denied") {
      // Si está denegado, solo puede habilitarse desde ajustes
      Alert.alert(
        "Permiso denegado",
        "Has denegado el permiso de ubicación anteriormente. Para habilitarlo, ve a la configuración de tu dispositivo.",
        [
          {
            text: "Ir a ajustes",
            onPress: () => {
              Linking.openSettings();
            },
          },
          {
            text: "Cancelar",
            style: "cancel",
          },
        ],
      );
    } else {
      // Si no está habilitado ni denegado, solicitar permiso
      try {
        await requestLocation();
      } catch {
        Alert.alert(
          "Error",
          "No se pudo obtener el permiso de ubicación. Intenta habilitarlo manualmente desde la configuración.",
        );
      }
    }
  };

  const getLocationStatusText = () => {
    if (!isAvailable) return "No disponible";
    switch (permissionStatus) {
      case "granted":
        return "Habilitado";
      case "denied":
        return "Denegado";
      case "undetermined":
        return "No configurado";
      default:
        return "No disponible";
    }
  };

  const getLocationStatusColor = () => {
    switch (permissionStatus) {
      case "granted":
        return colors.semantic.success.main;
      case "denied":
        return colors.semantic.error.main;
      default:
        return colors.light.text.tertiary;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sección: Permisos */}
        <ProfileSection
          title="Permisos de la aplicación"
          style={styles.section}
        >
          <View style={styles.permissionContainer}>
            {/* Permiso de ubicación */}
            <View style={styles.permissionItem}>
              <View style={styles.permissionHeader}>
                <View style={styles.permissionLeft}>
                  <View
                    style={[
                      styles.permissionIconContainer,
                      { backgroundColor: colors.semantic.info.bg },
                    ]}
                  >
                    <MapPin size={20} color={colors.semantic.info.main} />
                  </View>
                  <View style={styles.permissionInfo}>
                    <Text style={styles.permissionTitle}>Ubicación</Text>
                    <Text
                      style={[
                        styles.permissionStatus,
                        { color: getLocationStatusColor() },
                      ]}
                    >
                      {getLocationStatusText()}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={isLocationEnabled}
                  onValueChange={handleToggleLocation}
                  disabled={isLoading || !isAvailable}
                  trackColor={{
                    false: colors.light.border.medium,
                    true: colors.semantic.success.main,
                  }}
                  thumbColor={colors.light.surface.primary}
                />
              </View>

              <Text style={styles.permissionDescription}>
                Usamos tu ubicación para mostrarte canchas cercanas y filtrar
                resultados por distancia. Solo se utiliza cuando estás usando la
                aplicación.
              </Text>

              {location && (
                <View style={styles.locationDetails}>
                  <Info size={16} color={colors.light.text.tertiary} />
                  <Text style={styles.locationDetailsText}>
                    Ubicación actual: {location.latitude.toFixed(4)},{" "}
                    {location.longitude.toFixed(4)}
                  </Text>
                </View>
              )}

              {permissionStatus === "denied" && (
                <View style={styles.deniedAlert}>
                  <Text style={styles.deniedAlertText}>
                    Has denegado el permiso de ubicación. Para habilitarlo, ve a
                    la configuración de tu dispositivo.
                  </Text>
                  <Button
                    variant="outline"
                    onPress={() => Linking.openSettings()}
                  >
                    Ir a ajustes
                  </Button>
                </View>
              )}
            </View>
          </View>
        </ProfileSection>

        {/* Sección: Políticas de Privacidad */}
        <ProfileSection
          title="Cómo protegemos tu información"
          style={styles.section}
        >
          <Card style={styles.privacyCard}>
            <View style={styles.privacyItem}>
              <View style={styles.privacyIconWrapper}>
                <MapPin size={24} color={colors.semantic.info.main} />
              </View>
              <View style={styles.privacyContent}>
                <Text style={styles.privacyTitle}>Ubicación</Text>
                <Text style={styles.privacyDescription}>
                  Tu ubicación solo se utiliza para buscar y mostrar canchas
                  cercanas. No compartimos tu ubicación con terceros ni la
                  almacenamos en nuestros servidores.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.privacyItem}>
              <View style={styles.privacyIconWrapper}>
                <Lock size={24} color={colors.semantic.success.main} />
              </View>
              <View style={styles.privacyContent}>
                <Text style={styles.privacyTitle}>Contraseñas</Text>
                <Text style={styles.privacyDescription}>
                  Todas las contraseñas están cifradas con algoritmos seguros
                  (SHA-256). Nunca almacenamos contraseñas en texto plano ni
                  tenemos acceso a ellas.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.privacyItem}>
              <View style={styles.privacyIconWrapper}>
                <MessageSquare size={24} color={colors.semantic.warning.main} />
              </View>
              <View style={styles.privacyContent}>
                <Text style={styles.privacyTitle}>Mensajes</Text>
                <Text style={styles.privacyDescription}>
                  Los mensajes entre usuarios están cifrados para proteger tu
                  privacidad. Solo tú y el destinatario pueden leer el contenido
                  de tus conversaciones.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.privacyItem}>
              <View style={styles.privacyIconWrapper}>
                <ShieldCheck size={24} color={colors.brand.primary} />
              </View>
              <View style={styles.privacyContent}>
                <Text style={styles.privacyTitle}>Datos personales</Text>
                <Text style={styles.privacyDescription}>
                  Tus datos personales (nombre, email, teléfono) están
                  protegidos y solo se comparten con usuarios con los que
                  interactúas directamente (reservas, retos, mensajes).
                </Text>
              </View>
            </View>
          </Card>
        </ProfileSection>

        {/* Sección: Información adicional */}
        <ProfileSection title="Más información" style={styles.section}>
          <View style={styles.menuSection}>
            <ProfileMenuItem
              icon={Info}
              label="Política de privacidad completa"
              onPress={() => {
                Alert.alert(
                  "Próximamente",
                  "La política de privacidad completa estará disponible próximamente.",
                );
              }}
            />
            <ProfileMenuItem
              icon={ShieldCheck}
              label="Términos y condiciones"
              onPress={() => {
                Alert.alert(
                  "Próximamente",
                  "Los términos y condiciones estarán disponibles próximamente.",
                );
              }}
            />
          </View>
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
  permissionContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  permissionItem: {
    gap: spacing[3],
  },
  permissionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  permissionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    flex: 1,
  },
  permissionIconContainer: {
    width: spacing[10],
    height: spacing[10],
    borderRadius: spacing.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  permissionInfo: {
    flex: 1,
  },
  permissionTitle: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  permissionStatus: {
    ...typography.variants.caption,
    marginTop: spacing[1],
  },
  permissionDescription: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  locationDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    backgroundColor: colors.light.background.secondary,
    borderRadius: spacing.radius.md,
  },
  locationDetailsText: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
    flex: 1,
  },
  deniedAlert: {
    padding: spacing[3],
    backgroundColor: colors.semantic.error.bg,
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    borderColor: colors.semantic.error.light,
    gap: spacing[3],
  },
  deniedAlertText: {
    ...typography.variants.bodySmall,
    color: colors.semantic.error.dark,
    lineHeight: 20,
  },
  privacyCard: {
    marginHorizontal: spacing[3],
    padding: spacing[4],
  },
  privacyItem: {
    flexDirection: "row",
    gap: spacing[3],
  },
  privacyIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.md,
    backgroundColor: colors.light.background.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  privacyContent: {
    flex: 1,
  },
  privacyTitle: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing[1],
  },
  privacyDescription: {
    ...typography.variants.bodySmall,
    color: colors.light.text.secondary,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: colors.light.border.light,
    marginVertical: spacing[4],
  },
  bottomSpacing: {
    height: spacing[6],
  },
});
