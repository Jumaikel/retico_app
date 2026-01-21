/**
 * Profile Feature Types
 * Tipos para el módulo de perfil
 */

export type AdminStats = {
  courts: number;
  reservations: number;
  rating: number;
};

export type AdminPlan = {
  name: string;
  status: string;
  features: string[];
  validUntil: string;
};

export type AdminProfile = {
  fullName: string;
  email: string;
  phone?: string;
  businessName?: string;
  location?: string;
  memberSince: string;
  stats: AdminStats;
  plan: AdminPlan;
};
