import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { colors } from "@/styles/theme/colors";
import { spacing } from "@/styles/theme/spacing";
import { useAuthStore } from "@/store/authStore";
import {
  getPendingPayment,
  clearPendingPayment,
} from "@/features/payments/utils/paymentStorage";

export default function PayPalSuccessScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const params = useLocalSearchParams<{
    subscription_id?: string;
    plan_name?: string;
    plan_price?: string;
  }>();

  const [navigationContext, setNavigationContext] = useState<string | null>(
    null,
  );

  useEffect(() => {
    // Leer el contexto de navegación del pago pendiente
    const loadContext = async () => {
      const pendingPayment = await getPendingPayment();
      if (pendingPayment?.from) {
        setNavigationContext(pendingPayment.from);
      }
    };
    loadContext();
  }, []);

  const handleContinue = async () => {
    // Limpiar el pago pendiente
    await clearPendingPayment();

    // Si viene desde gestión de suscripción, volver allí
    if (navigationContext === "subscription") {
      router.replace("/(app)/subscription");
      return;
    }

    // Navegar según el rol del usuario
    if (!user) {
      router.replace("/(auth)/login");
      return;
    }

    // Determinar la ruta según el rol (roleId es number: 1=Jugador, 2=Admin)
    if (user.roleId === 2 || user.roleId === 3) {
      // Admin o System Admin
      router.replace("/(app)/(admin-tabs)/dashboard");
    } else {
      // Jugador (roleId === 1)
      router.replace("/(app)/(player-tabs)/home");
    }
  };

  const formatPrice = (price: string | undefined) => {
    if (!price) return "0";
    const numPrice = parseFloat(price);
    return numPrice.toLocaleString("es-CR");
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* Icono de éxito */}
        <View style={styles.iconContainer}>
          <Text style={styles.successIcon}>🎉</Text>
        </View>

        {/* Título */}
        <Text style={styles.title}>¡Pago exitoso!</Text>

        {/* Mensaje principal */}
        <Text style={styles.message}>
          Tu suscripción ha sido activada correctamente.
        </Text>

        {/* Tarjeta de detalles */}
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Detalles de la suscripción</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Plan:</Text>
            <Text style={styles.detailValue}>
              {params.plan_name || "Plan seleccionado"}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Monto:</Text>
            <Text style={styles.detailValue}>
              ₡{formatPrice(params.plan_price)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Estado:</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Activa</Text>
            </View>
          </View>

          {params.subscription_id && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>ID de suscripción:</Text>
              <Text style={styles.detailValueSmall} numberOfLines={1}>
                {params.subscription_id}
              </Text>
            </View>
          )}
        </View>

        {/* Información adicional */}
        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoText}>
            Recibirás un correo de confirmación con los detalles de tu
            suscripción. Ahora puedes disfrutar de todas las funciones de
            ReTico.
          </Text>
        </View>

        {/* Botones */}
        <View style={styles.buttonGroup}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleContinue}
          >
            <Text style={styles.buttonText}>Comenzar a usar ReTico</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingTop: spacing[12],
    paddingHorizontal: spacing.screen.horizontal,
    paddingBottom: spacing[8],
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: spacing[4],
  },
  successIcon: {
    fontSize: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.light.text.primary,
    marginBottom: spacing[3],
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: colors.light.text.secondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: spacing[8],
    paddingHorizontal: spacing[4],
  },
  detailsCard: {
    width: "100%",
    backgroundColor: colors.light.background.secondary,
    borderRadius: 16,
    padding: spacing[5],
    marginBottom: spacing[6],
    borderWidth: 1,
    borderColor: colors.light.border.light,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.light.text.primary,
    marginBottom: spacing[4],
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[3],
    gap: spacing[3],
  },
  detailLabel: {
    fontSize: 14,
    color: colors.light.text.secondary,
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 14,
    color: colors.light.text.primary,
    fontWeight: "600",
    textAlign: "right",
    flex: 1,
  },
  detailValueSmall: {
    fontSize: 12,
    color: colors.light.text.tertiary,
    fontFamily: "monospace",
    textAlign: "right",
    flex: 1,
  },
  statusBadge: {
    backgroundColor: "***REMOVED***10b981",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "***REMOVED***FFFFFF",
  },
  infoBox: {
    width: "100%",
    flexDirection: "row",
    backgroundColor: "***REMOVED***eff6ff",
    borderRadius: 12,
    padding: spacing[4],
    marginBottom: spacing[8],
    gap: spacing[3],
    borderWidth: 1,
    borderColor: "***REMOVED***bfdbfe",
  },
  infoIcon: {
    fontSize: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "***REMOVED***1e40af",
    lineHeight: 20,
  },
  buttonGroup: {
    width: "100%",
    gap: spacing[3],
  },
  button: {
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[6],
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  primaryButton: {
    backgroundColor: colors.brand.primary,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "***REMOVED***FFFFFF",
  },
});
