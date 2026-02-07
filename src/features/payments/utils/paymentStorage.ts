import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Estructura de datos para un pago pendiente
 */
export interface PendingPayment {
  subscriptionId: string;
  planId: number;
  planName: string;
  planPrice: number;
  timestamp: number;
  scp_id?: number;
  pgo_id?: number;
  from?: string; // Contexto de navegación (ej: 'subscription' para cambio de plan)
}

const PENDING_PAYMENT_KEY = "@retico/pending_payment";

/**
 * Guarda información de un pago pendiente
 */
export async function savePendingPayment(
  payment: PendingPayment,
): Promise<void> {
  try {
    const data = JSON.stringify(payment);
    await AsyncStorage.setItem(PENDING_PAYMENT_KEY, data);
    console.log("[PaymentStorage] Pago pendiente guardado:", payment);
  } catch (error) {
    console.error("[PaymentStorage] Error guardando pago pendiente:", error);
    throw error;
  }
}

/**
 * Obtiene el pago pendiente si existe
 */
export async function getPendingPayment(): Promise<PendingPayment | null> {
  try {
    const data = await AsyncStorage.getItem(PENDING_PAYMENT_KEY);
    if (!data) {
      return null;
    }

    const payment = JSON.parse(data) as PendingPayment;
    console.log("[PaymentStorage] Pago pendiente recuperado:", payment);
    return payment;
  } catch (error) {
    console.error("[PaymentStorage] Error obteniendo pago pendiente:", error);
    return null;
  }
}

/**
 * Limpia el pago pendiente
 */
export async function clearPendingPayment(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PENDING_PAYMENT_KEY);
    console.log("[PaymentStorage] Pago pendiente limpiado");
  } catch (error) {
    console.error("[PaymentStorage] Error limpiando pago pendiente:", error);
    throw error;
  }
}

/**
 * Verifica si hay un pago pendiente
 */
export async function hasPendingPayment(): Promise<boolean> {
  const payment = await getPendingPayment();
  return payment !== null;
}

/**
 * Verifica si el pago pendiente es reciente (menos de 24 horas)
 */
export async function isPendingPaymentRecent(
  maxAgeHours: number = 24,
): Promise<boolean> {
  const payment = await getPendingPayment();
  if (!payment) {
    return false;
  }

  const now = Date.now();
  const ageMs = now - payment.timestamp;
  const ageHours = ageMs / (1000 * 60 * 60);

  return ageHours < maxAgeHours;
}
