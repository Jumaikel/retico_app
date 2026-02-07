import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import { Alert } from "react-native";
import {
  getPendingPayment,
  isPendingPaymentRecent,
  clearPendingPayment,
} from "../utils/paymentStorage";

/**
 * Hook para detectar y reanudar pagos pendientes al iniciar la app
 */
export function usePaymentResume() {
  const router = useRouter();
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    // Solo ejecutar una vez al montar
    if (hasCheckedRef.current) return;
    hasCheckedRef.current = true;

    const checkPendingPayment = async () => {
      try {
        console.log("[PaymentResume] Verificando pagos pendientes...");

        const pendingPayment = await getPendingPayment();

        if (!pendingPayment) {
          console.log("[PaymentResume] No hay pagos pendientes");
          return;
        }

        console.log("[PaymentResume] Pago pendiente encontrado:", {
          subscriptionId: pendingPayment.subscriptionId,
          planName: pendingPayment.planName,
          timestamp: new Date(pendingPayment.timestamp).toISOString(),
        });

        // Verificar si el pago es reciente (menos de 24 horas)
        const isRecent = await isPendingPaymentRecent(24);

        if (!isRecent) {
          console.log(
            "[PaymentResume] Pago pendiente muy antiguo, limpiando...",
          );
          await clearPendingPayment();
          return;
        }

        // Preguntar al usuario si quiere verificar el estado
        Alert.alert(
          "Pago pendiente",
          `Tienes un pago pendiente para el plan "${pendingPayment.planName}". ¿Deseas verificar su estado?`,
          [
            {
              text: "Cancelar",
              style: "cancel",
              onPress: async () => {
                // No limpiar el pago para que pueda revisarlo después
                console.log(
                  "[PaymentResume] Usuario canceló verificación, manteniendo pago pendiente",
                );
              },
            },
            {
              text: "Verificar",
              onPress: () => {
                console.log(
                  "[PaymentResume] Navegando a pantalla de procesamiento",
                );

                // Navegar a la pantalla de procesamiento
                router.push({
                  pathname: "/paypal/processing",
                  params: {
                    subscription_id: pendingPayment.subscriptionId,
                    plan_name: pendingPayment.planName,
                    plan_price: pendingPayment.planPrice.toString(),
                  },
                });
              },
            },
            {
              text: "Olvidar",
              style: "destructive",
              onPress: async () => {
                console.log("[PaymentResume] Usuario eliminó pago pendiente");
                await clearPendingPayment();
              },
            },
          ],
        );
      } catch (error) {
        console.error(
          "[PaymentResume] Error verificando pagos pendientes:",
          error,
        );
      }
    };

    // Esperar un poco antes de verificar para que la app esté completamente cargada
    const timeoutId = setTimeout(() => {
      checkPendingPayment();
    }, 2000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [router]);
}
