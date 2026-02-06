import { supabase } from "@/lib/supabase/client";

/**
 * Response de paypal-create-subscription Edge Function
 */
export interface CreateSubscriptionResponse {
  ok: boolean;
  scp_id: number;
  pgo_id: number;
  subscription_id: string;
  approval_url: string;
  error?: string;
}

/**
 * Response de paypal-sync-subscription Edge Function
 */
export interface SyncSubscriptionResponse {
  ok: boolean;
  paypal_status: string;
  mapped_estado: string;
  scp_id: number;
  pgo_id?: number;
  subscription_id: string;
  error?: string;
}

/**
 * Errores personalizados para PayPal
 */
export class PayPalError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: any,
  ) {
    super(message);
    this.name = "PayPalError";
  }
}

/**
 * Helper para diagnosticar errores de Edge Functions
 */
function diagnosticEdgeFunctionError(error: any): void {
  console.log("[PayPal] Diagnóstico detallado del error:");
  console.log("[PayPal] - Error object keys:", Object.keys(error));
  console.log("[PayPal] - Error.message:", error?.message);
  console.log("[PayPal] - Error.name:", error?.name);
  console.log("[PayPal] - Error.stack:", error?.stack);
  console.log("[PayPal] - Error.context:", error?.context);

  // Para FunctionsHttpError, intentar obtener el body de la respuesta
  if (error?.context) {
    console.log(
      "[PayPal] - context stringified:",
      JSON.stringify(error.context),
    );
  }

  // Intentar acceder a propiedades adicionales
  try {
    const errorProps = Object.getOwnPropertyNames(error);
    console.log("[PayPal] - All error properties:", errorProps);

    errorProps.forEach((prop) => {
      if (prop !== "stack" && typeof error[prop] !== "function") {
        console.log(`[PayPal] - error.${prop}:`, error[prop]);
      }
    });
  } catch (e) {
    console.log("[PayPal] - No se pudieron listar propiedades:", e);
  }
}

/**
 * Crea una suscripción de PayPal invocando la Edge Function
 */
export async function createPayPalSubscription(
  planId: number,
): Promise<CreateSubscriptionResponse> {
  try {
    console.log("[PayPal] Creando suscripción para plan:", planId);

    // Refrescar la sesión para obtener el user ID
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.refreshSession();

    if (sessionError) {
      console.error("[PayPal] Error al refrescar sesión:", sessionError);
      throw new PayPalError(
        "No se pudo actualizar la sesión. Por favor, inicia sesión nuevamente.",
        "SESSION_REFRESH_ERROR",
        sessionError,
      );
    }

    if (!session?.user?.id) {
      throw new PayPalError(
        "No hay sesión activa. Por favor, inicia sesión nuevamente.",
        "NO_SESSION",
      );
    }

    const usr_auth_uid = session.user.id;

    console.log(
      "[PayPal] Request body:",
      JSON.stringify({ pln_id: planId, usr_auth_uid }),
    );
    console.log("[PayPal] Usuario autenticado:", usr_auth_uid);

    const { data, error } = await supabase.functions.invoke(
      "paypal-create-subscription",
      {
        body: { pln_id: planId, usr_auth_uid },
      },
    );

    console.log("[PayPal] Response completa:", {
      data: data,
      error: error,
      hasError: !!error,
      hasData: !!data,
    });

    if (error) {
      console.error("[PayPal] Error en Edge Function detectado");

      // Diagnóstico profundo
      diagnosticEdgeFunctionError(error);

      console.error("[PayPal] Error en Edge Function (detallado):", {
        message: error.message,
        name: error.name,
        context: error.context,
        details: error,
        stringified: JSON.stringify(error),
      });

      // Intentar leer el body del error si existe
      let errorBody = null;
      let parsedErrorBody = null;
      try {
        if (error.context && typeof error.context.text === "function") {
          errorBody = await error.context.text();
          console.error("[PayPal] Body del error (text):", errorBody);
          try {
            parsedErrorBody = JSON.parse(errorBody);
            console.error("[PayPal] Body del error (JSON):", parsedErrorBody);

            // Si es un error 409 (suscripción ya existe), lanzar error específico
            if (
              error.context?.status === 409 ||
              parsedErrorBody?.error?.includes("already has")
            ) {
              throw new PayPalError(
                "Ya tienes una suscripción pendiente. Por favor, completa o cancela el pago pendiente antes de crear una nueva suscripción.",
                "SUBSCRIPTION_ALREADY_EXISTS",
                parsedErrorBody,
              );
            }

            // Si es un error de token inválido de PayPal
            if (
              error.context?.status === 400 &&
              (parsedErrorBody?.error?.includes("invalid_token") ||
                parsedErrorBody?.error?.includes("PayPal token error"))
            ) {
              throw new PayPalError(
                "Error de configuración de PayPal. Por favor, contacta al soporte técnico. El sistema necesita actualizar sus credenciales de PayPal.",
                "PAYPAL_TOKEN_ERROR",
                parsedErrorBody,
              );
            }
          } catch (parseError) {
            if (parseError instanceof PayPalError) {
              throw parseError;
            }
            console.error("[PayPal] No se pudo parsear el body como JSON");
          }
        }
      } catch (e) {
        if (e instanceof PayPalError) {
          throw e;
        }
        console.error("[PayPal] No se pudo leer el body del error:", e);
      }

      throw new PayPalError(
        `Edge Function error: ${error.message || "Unknown error"}`,
        "EDGE_FUNCTION_ERROR",
        error,
      );
    }

    if (!data || !data.ok) {
      console.error("[PayPal] Respuesta no exitosa (detallado):", {
        data: data,
        dataOk: data?.ok,
        dataError: data?.error,
        dataStringified: JSON.stringify(data),
      });

      throw new PayPalError(
        data?.error || "Error desconocido al crear suscripción",
        "CREATE_FAILED",
        data,
      );
    }

    console.log("[PayPal] Suscripción creada exitosamente:", {
      scp_id: data.scp_id,
      subscription_id: data.subscription_id,
    });

    return data as CreateSubscriptionResponse;
  } catch (error) {
    if (error instanceof PayPalError) {
      throw error;
    }

    console.error("[PayPal] Error inesperado:", error);
    throw new PayPalError(
      "Error de conexión al crear suscripción",
      "NETWORK_ERROR",
      error,
    );
  }
}

/**
 * Sincroniza el estado de una suscripción con PayPal
 */
export async function syncPayPalSubscription(
  subscriptionId: string,
): Promise<SyncSubscriptionResponse> {
  try {
    console.log("[PayPal] Sincronizando suscripción:", subscriptionId);

    // Refrescar la sesión para obtener el user ID
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.refreshSession();

    if (sessionError) {
      console.error("[PayPal] Error al refrescar sesión (sync):", sessionError);
      throw new PayPalError(
        "No se pudo actualizar la sesión. Por favor, inicia sesión nuevamente.",
        "SESSION_REFRESH_ERROR",
        sessionError,
      );
    }

    if (!session?.user?.id) {
      throw new PayPalError(
        "No hay sesión activa. Por favor, inicia sesión nuevamente.",
        "NO_SESSION",
      );
    }

    const usr_auth_uid = session.user.id;

    console.log(
      "[PayPal] Sync request body:",
      JSON.stringify({ subscription_id: subscriptionId, usr_auth_uid }),
    );

    const { data, error } = await supabase.functions.invoke(
      "paypal-sync-subscription",
      {
        body: { subscription_id: subscriptionId, usr_auth_uid },
      },
    );

    console.log("[PayPal] Sync response completa:", {
      data: data,
      error: error,
      hasError: !!error,
      hasData: !!data,
    });

    if (error) {
      console.error("[PayPal] Error en Edge Function (sync) detectado");

      // Diagnóstico profundo
      diagnosticEdgeFunctionError(error);

      console.error("[PayPal] Error en Edge Function (sync - detallado):", {
        message: error.message,
        name: error.name,
        context: error.context,
        details: error,
        stringified: JSON.stringify(error),
      });

      // Intentar leer el body del error si existe
      let errorBody = null;
      try {
        if (error.context && typeof error.context.text === "function") {
          errorBody = await error.context.text();
          console.error("[PayPal] Body del error (sync - text):", errorBody);
          try {
            const parsedBody = JSON.parse(errorBody);
            console.error("[PayPal] Body del error (sync - JSON):", parsedBody);
          } catch {
            console.error(
              "[PayPal] No se pudo parsear el body como JSON (sync)",
            );
          }
        }
      } catch (e) {
        console.error("[PayPal] No se pudo leer el body del error (sync):", e);
      }

      throw new PayPalError(
        `Sync error: ${error.message || "Unknown error"}`,
        "EDGE_FUNCTION_ERROR",
        error,
      );
    }

    if (!data || !data.ok) {
      console.error("[PayPal] Respuesta no exitosa (sync - detallado):", {
        data: data,
        dataOk: data?.ok,
        dataError: data?.error,
        dataStringified: JSON.stringify(data),
      });

      throw new PayPalError(
        data?.error || "Error desconocido al sincronizar suscripción",
        "SYNC_FAILED",
        data,
      );
    }

    console.log("[PayPal] Suscripción sincronizada:", {
      paypal_status: data.paypal_status,
      mapped_estado: data.mapped_estado,
    });

    return data as SyncSubscriptionResponse;
  } catch (error) {
    if (error instanceof PayPalError) {
      throw error;
    }

    console.error("[PayPal] Error inesperado (sync):", error);
    throw new PayPalError(
      "Error de conexión al sincronizar suscripción",
      "NETWORK_ERROR",
      error,
    );
  }
}

/**
 * Determina si un estado de suscripción es final (no requiere más polling)
 */
export function isSubscriptionStatusFinal(mappedEstado: string): boolean {
  const finalStatuses = [
    "ACTIVA",
    "CANCELADA",
    "SUSPENDIDA",
    "EXPIRADA",
    "RECHAZADA",
  ];
  return finalStatuses.includes(mappedEstado.toUpperCase());
}

/**
 * Determina si un estado es exitoso
 */
export function isSubscriptionStatusSuccess(mappedEstado: string): boolean {
  return mappedEstado.toUpperCase() === "ACTIVA";
}

/**
 * Determina si un estado es fallido
 */
export function isSubscriptionStatusFailed(mappedEstado: string): boolean {
  const failedStatuses = ["CANCELADA", "SUSPENDIDA", "EXPIRADA", "RECHAZADA"];
  return failedStatuses.includes(mappedEstado.toUpperCase());
}

/**
 * Obtiene un mensaje amigable para el usuario según el estado
 */
export function getSubscriptionStatusMessage(mappedEstado: string): string {
  const messages: Record<string, string> = {
    ACTIVA: "Tu suscripción está activa",
    PENDIENTE_PAGO: "Esperando confirmación de pago",
    EN_GRACIA: "Tu suscripción está en período de gracia",
    SUSPENDIDA: "Tu suscripción ha sido suspendida",
    CANCELADA: "La suscripción fue cancelada",
    EXPIRADA: "Tu suscripción ha expirado",
    RECHAZADA: "El pago fue rechazado",
    PRUEBA: "Período de prueba activo",
  };

  return (
    messages[mappedEstado.toUpperCase()] || "Estado de suscripción desconocido"
  );
}
