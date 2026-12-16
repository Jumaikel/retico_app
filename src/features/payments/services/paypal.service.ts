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
 * Asegura que hay una sesión vigente: las Edge Functions identifican
 * al usuario por el JWT que supabase-js adjunta en cada invocación
 */
async function ensureFreshSession(): Promise<void> {
  const {
    data: { session },
    error,
  } = await supabase.auth.refreshSession();

  if (error) {
    throw new PayPalError(
      "No se pudo actualizar la sesión. Por favor, inicia sesión nuevamente.",
      "SESSION_REFRESH_ERROR",
      error,
    );
  }

  if (!session?.user?.id) {
    throw new PayPalError(
      "No hay sesión activa. Por favor, inicia sesión nuevamente.",
      "NO_SESSION",
    );
  }
}

/**
 * Traduce un error HTTP de una Edge Function a un PayPalError
 */
async function toPayPalError(error: any): Promise<PayPalError> {
  const status: number | undefined = error?.context?.status;
  const body = await error?.context?.json?.().catch(() => null);
  const serverMessage: string = body?.error ?? "";

  if (status === 409 || serverMessage.includes("already has")) {
    return new PayPalError(
      "Ya tienes una suscripción pendiente. Por favor, completa o cancela el pago pendiente antes de crear una nueva suscripción.",
      "SUBSCRIPTION_ALREADY_EXISTS",
      body,
    );
  }

  if (serverMessage.includes("PayPal token error")) {
    return new PayPalError(
      "Error de configuración de PayPal. Por favor, contacta al soporte técnico. El sistema necesita actualizar sus credenciales de PayPal.",
      "PAYPAL_TOKEN_ERROR",
      body,
    );
  }

  return new PayPalError(
    `Edge Function error: ${serverMessage || error?.message || "Unknown error"}`,
    "EDGE_FUNCTION_ERROR",
    body,
  );
}

/**
 * Invoca una Edge Function de PayPal con la sesión del usuario
 */
async function invokePayPalFunction<T extends { ok: boolean; error?: string }>(
  name: string,
  body: Record<string, unknown>,
  failure: { code: string; message: string; network: string },
): Promise<T> {
  try {
    await ensureFreshSession();

    const { data, error }: { data: T | null; error: any } =
      await supabase.functions.invoke(name, { body });

    if (error) throw await toPayPalError(error);
    if (!data?.ok) {
      throw new PayPalError(data?.error || failure.message, failure.code, data);
    }

    return data;
  } catch (error) {
    if (error instanceof PayPalError) {
      console.error(`[PayPal] ${name}:`, error.code, error.message);
      throw error;
    }

    console.error(`[PayPal] ${name}: error inesperado`, error);
    throw new PayPalError(failure.network, "NETWORK_ERROR", error);
  }
}

/**
 * Crea una suscripción de PayPal invocando la Edge Function
 */
export async function createPayPalSubscription(
  planId: number,
): Promise<CreateSubscriptionResponse> {
  return invokePayPalFunction<CreateSubscriptionResponse>(
    "paypal-create-subscription",
    { pln_id: planId },
    {
      code: "CREATE_FAILED",
      message: "Error desconocido al crear suscripción",
      network: "Error de conexión al crear suscripción",
    },
  );
}

/**
 * Sincroniza el estado de una suscripción con PayPal
 */
export async function syncPayPalSubscription(
  subscriptionId: string,
): Promise<SyncSubscriptionResponse> {
  return invokePayPalFunction<SyncSubscriptionResponse>(
    "paypal-sync-subscription",
    { subscription_id: subscriptionId },
    {
      code: "SYNC_FAILED",
      message: "Error desconocido al sincronizar suscripción",
      network: "Error de conexión al sincronizar suscripción",
    },
  );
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
