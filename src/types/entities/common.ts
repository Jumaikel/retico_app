export type YesNo = "SI" | "NO";

export type CourtStatus = "ACTIVA" | "SUSPENDIDA_POR_PLAN" | "INACTIVA";

export type ReservationStatus =
  | "PENDIENTE"
  | "ACEPTADA"
  | "RECHAZADA"
  | "CANCELADA"
  | "PAGADA";

export type RequestStatus = "EN_SOLICITUD" | "ACEPTADA" | "RECHAZADA";

export type MatchStatus = "PENDIENTE" | "ACEPTADA" | "RECHAZADA" | "CANCELADA";

export type SubscriptionStatus =
  | "ACTIVA"
  | "PENDIENTE_PAGO"
  | "EN_GRACIA"
  | "SUSPENDIDA"
  | "CANCELADA"
  | "EXPIRADA"
  | "RECHAZADA"
  | "PRUEBA";

export type PaymentStatus =
  | "PENDIENTE"
  | "APROBADO"
  | "RECHAZADO"
  | "CANCELADO"
  | "REEMBOLSADO"
  | "EN_PROCESO"
  | "EXPIRADO";

export type PlanType = "MENSUAL" | "ANUAL";

export type TeamMemberStatus = "EN_SOLICITUD" | "ACEPTADO" | "RECHAZADO";
