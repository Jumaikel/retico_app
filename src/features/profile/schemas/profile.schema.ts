/**
 * Profile Schemas (Zod)
 * Validación de datos del perfil de usuario basado en tabla `usuarios`
 */

import { z } from "zod";

/**
 * Schema para datos del usuario (lectura)
 * Basado en columnas reales de la tabla usuarios
 */
export const UserProfileSchema = z.object({
  id: z.number(),
  authUid: z.string().nullable().optional(),
  firstName: z.string().min(1, "El nombre es requerido"),
  lastName: z.string().nullable().optional(),
  email: z.string().email("Email inválido"),
  authProvider: z.enum(["LOCAL", "GOOGLE", "APPLE"]).nullable().optional(),
  emailVerified: z.enum(["SI", "NO"]).nullable().optional(),
  phone: z.string().nullable().optional(),
  countryCode: z.string().nullable().optional(),
  profilePicture: z.string().url().nullable().optional(),
  registeredAt: z.string().nullable().optional(),
  active: z.enum(["SI", "NO"]).nullable().optional(),
  roleId: z.number(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

/**
 * Schema para actualizar perfil (solo campos editables)
 */
export const UpdateProfilePayloadSchema = z.object({
  firstName: z.string().min(1, "El nombre es requerido").max(50),
  lastName: z.string().max(50).nullable().optional(),
  phone: z
    .string()
    .regex(/^[0-9-]+$/, "Teléfono inválido")
    .nullable()
    .optional(),
  countryCode: z.string().max(5).nullable().optional(),
  // profilePicture se maneja por separado (upload)
});

export type UpdateProfilePayload = z.infer<typeof UpdateProfilePayloadSchema>;

/**
 * Schema para Plan
 */
export const PlanSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable().optional(),
  price: z.number(),
  type: z.enum(["MENSUAL", "ANUAL"]),
  userTypeId: z.number(),
});

export type PlanData = z.infer<typeof PlanSchema>;

/**
 * Schema para Límites del Plan
 */
export const PlanLimitsSchema = z.object({
  planId: z.number(),
  maxTeams: z.number().nullable().optional(),
  showsAds: z.enum(["SI", "NO"]),
  maxCourts: z.number().nullable().optional(),
});

export type PlanLimitsData = z.infer<typeof PlanLimitsSchema>;

/**
 * Schema para Suscripción
 */
export const SubscriptionSchema = z.object({
  id: z.number(),
  startDate: z.string(),
  endDate: z.string().nullable().optional(),
  status: z.enum([
    "ACTIVA",
    "PENDIENTE_PAGO",
    "EN_GRACIA",
    "SUSPENDIDA",
    "CANCELADA",
    "EXPIRADA",
    "RECHAZADA",
    "PRUEBA",
  ]),
  planId: z.number(),
  userId: z.number(),
});

export type SubscriptionData = z.infer<typeof SubscriptionSchema>;

/**
 * ViewModel combinado para mostrar en UI
 */
export const SubscriptionViewModelSchema = z.object({
  subscription: SubscriptionSchema.nullable(),
  plan: PlanSchema.nullable(),
  limits: PlanLimitsSchema.nullable(),
  // Campos derivados para UI
  planName: z.string(),
  hasAds: z.boolean(),
  maxTeams: z.number().nullable(),
  isActive: z.boolean(),
});

export type SubscriptionViewModel = z.infer<typeof SubscriptionViewModelSchema>;
