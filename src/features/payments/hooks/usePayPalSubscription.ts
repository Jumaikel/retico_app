import { useState, useCallback } from "react";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import {
  createPayPalSubscription,
  PayPalError,
} from "../services/paypal.service";
import { savePendingPayment, PendingPayment } from "../utils/paymentStorage";

export interface UsePayPalSubscriptionResult {
  isProcessing: boolean;
  error: string | null;
  initiateSubscription: (
    planId: number,
    planName: string,
    planPrice: number,
    from?: string,
  ) => Promise<void>;
  clearError: () => void;
}

/**
 * Hook para manejar el flujo completo de suscripción con PayPal
 */
export function usePayPalSubscription(): UsePayPalSubscriptionResult {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const initiateSubscription = useCallback(
    async (planId: number, planName: string, planPrice: number, from?: string) => {
      setIsProcessing(true);
      setError(null);

      try {
        console.log("[usePayPalSubscription] Iniciando suscripción:", {
          planId,
          planName,
          planPrice,
          from,
        });

        // 1. Crear la suscripción en el backend
        console.log(
          "[usePayPalSubscription] Llamando a createPayPalSubscription...",
        );
        const response = await createPayPalSubscription(planId);

        console.log(
          "[usePayPalSubscription] Response recibida:",
          JSON.stringify(response),
        );

        if (!response.ok || !response.approval_url) {
          console.error("[usePayPalSubscription] Response inválida:", response);
          throw new PayPalError(
            "No se recibió la URL de aprobación de PayPal",
            "NO_APPROVAL_URL",
          );
        }

        // 2. Guardar información del pago pendiente
        const pendingPayment: PendingPayment = {
          subscriptionId: response.subscription_id,
          planId,
          planName,
          planPrice,
          timestamp: Date.now(),
          scp_id: response.scp_id,
          pgo_id: response.pgo_id,
          from,
        };

        await savePendingPayment(pendingPayment);

        console.log("[usePayPalSubscription] Pago pendiente guardado:", {
          subscriptionId: response.subscription_id,
        });

        // 3. Construir la URL de retorno
        const returnUrl = Linking.createURL("paypal-return");

        console.log("[usePayPalSubscription] Abriendo PayPal:", {
          approvalUrl: response.approval_url,
          returnUrl,
        });

        // 4. Abrir PayPal en el navegador
        const result = await WebBrowser.openAuthSessionAsync(
          response.approval_url,
          returnUrl,
        );

        console.log("[usePayPalSubscription] Resultado de WebBrowser:", result);

        // 5. Manejar el resultado
        if (result.type === "success") {
          // Usuario completó la acción en PayPal (puede ser aprobación o cancelación)
          // Navegar a la pantalla de procesamiento
          console.log(
            "[usePayPalSubscription] Navegando a processing con subscription_id:",
            response.subscription_id,
          );

          router.push({
            pathname: "/paypal/processing",
            params: {
              subscription_id: response.subscription_id,
              plan_name: planName,
              plan_price: planPrice.toString(),
            },
          });
        } else if (result.type === "cancel") {
          // Usuario canceló el navegador
          console.log("[usePayPalSubscription] Usuario canceló PayPal");
          setError(
            "Cancelaste el proceso de pago. Puedes intentarlo nuevamente cuando desees.",
          );

          // Navegar a pantalla de fallo
          router.push({
            pathname: "/paypal/failure",
            params: {
              reason: "cancelled_by_user",
              subscription_id: response.subscription_id,
              message: "Cancelaste el proceso de pago",
            },
          });
        } else if (result.type === "dismiss" || result.type === "locked") {
          // Usuario cerró el navegador de otra forma
          console.log(
            "[usePayPalSubscription] Navegador cerrado/bloqueado:",
            result.type,
          );
          setError(
            "Se cerró la ventana de PayPal. Tu pago puede estar pendiente.",
          );

          // Navegar a pantalla de procesamiento por si acaso completó el pago
          router.push({
            pathname: "/paypal/processing",
            params: {
              subscription_id: response.subscription_id,
              plan_name: planName,
              plan_price: planPrice.toString(),
            },
          });
        }
      } catch (err) {
        const error = err as any;
        console.error("[usePayPalSubscription] Error capturado:", {
          error: error,
          errorType: error?.constructor?.name,
          errorMessage: error?.message,
          errorCode: error?.code,
          errorDetails: error?.details,
          errorStringified: JSON.stringify(
            error,
            Object.getOwnPropertyNames(error),
          ),
        });

        let errorMessage = "Error al procesar el pago. Intenta nuevamente.";

        if (error instanceof PayPalError) {
          console.log("[usePayPalSubscription] Es un PayPalError:", {
            code: error.code,
            message: error.message,
            details: error.details,
          });

          if (error.code === "SUBSCRIPTION_ALREADY_EXISTS") {
            errorMessage =
              "Ya tienes una suscripción pendiente de pago. Ve a 'Mi Suscripción' para completar o cancelar el pago pendiente.";
          } else if (error.code === "PAYPAL_TOKEN_ERROR") {
            errorMessage =
              "Error de configuración de PayPal. Por favor, contacta al soporte técnico.";
            console.error(
              "[usePayPalSubscription] Error de token PayPal:",
              error.details,
            );
          } else if (error.code === "EDGE_FUNCTION_ERROR") {
            errorMessage =
              "Error de conexión con el servidor. Verifica tu internet.";
          } else if (error.code === "CREATE_FAILED") {
            errorMessage =
              error.message || "No se pudo crear la suscripción en PayPal.";
          } else if (error.code === "NO_SESSION") {
            errorMessage = "Tu sesión ha expirado. Por favor, inicia sesión.";
          } else {
            errorMessage = error.message;
          }
        } else if (error instanceof Error) {
          console.log("[usePayPalSubscription] Es un Error genérico:", {
            message: error.message,
            stack: error.stack,
          });
          errorMessage = error.message;
        }

        console.error(
          "[usePayPalSubscription] Mensaje final de error:",
          errorMessage,
        );
        setError(errorMessage);
      } finally {
        setIsProcessing(false);
      }
    },
    [router],
  );

  return {
    isProcessing,
    error,
    initiateSubscription,
    clearError,
  };
}
