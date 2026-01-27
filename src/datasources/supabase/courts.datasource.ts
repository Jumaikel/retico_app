import { db } from "./supabase_db";

import type { Court } from "@/types/entities/court.entity";

type CourtsRow = {
  cnc_id: number;
  cnc_nombre: string;
  cnc_descripcion?: string | null;
  cnc_direccion: string;
  cnc_latitud: number;
  cnc_longitud: number;
  cnc_precio_hora: number;
  cnc_activa?: string | null;
  cnc_reputacion?: number | null;
  cnc_codigo_pais: string;
  cnc_celular: string;
  cnc_estado?: string | null;
  cnc_visible_mapa?: string | null;
  cnc_bloquear_reservas?: string | null;
  cnc_likes_count?: number | null;
  cnc_verificada?: string | null;
  cnc_deporte: number;
  cnc_administrador?: number | null;
};

function mapRowToCourt(row: CourtsRow): Court {
  return {
    id: row.cnc_id,
    name: row.cnc_nombre,
    description: row.cnc_descripcion ?? null,
    address: row.cnc_direccion,
    latitude: row.cnc_latitud,
    longitude: row.cnc_longitud,
    pricePerHour: row.cnc_precio_hora,
    active: (row.cnc_activa as any) ?? null,
    reputation: row.cnc_reputacion ?? null,
    countryCode: row.cnc_codigo_pais,
    phone: row.cnc_celular,
    status: (row.cnc_estado as any) ?? null,
    visibleOnMap: (row.cnc_visible_mapa as any) ?? null,
    blockReservations: (row.cnc_bloquear_reservas as any) ?? null,
    likesCount: row.cnc_likes_count ?? null,
    verified: (row.cnc_verificada as any) ?? null,
    sportId: row.cnc_deporte,
    adminId: row.cnc_administrador ?? null,
  };
}

function mapCourtToRow(court: Partial<Court>): Partial<CourtsRow> {
  const row: Partial<CourtsRow> = {};

  if (court.id !== undefined) row.cnc_id = court.id;
  if (court.name !== undefined) row.cnc_nombre = court.name;
  if (court.description !== undefined) row.cnc_descripcion = court.description;
  if (court.address !== undefined) row.cnc_direccion = court.address;
  if (court.latitude !== undefined) row.cnc_latitud = court.latitude;
  if (court.longitude !== undefined) row.cnc_longitud = court.longitude;
  if (court.pricePerHour !== undefined)
    row.cnc_precio_hora = court.pricePerHour;
  if (court.active !== undefined) row.cnc_activa = court.active;
  if (court.reputation !== undefined) row.cnc_reputacion = court.reputation;
  if (court.countryCode !== undefined) row.cnc_codigo_pais = court.countryCode;
  if (court.phone !== undefined) row.cnc_celular = court.phone;
  if (court.status !== undefined) row.cnc_estado = court.status;
  if (court.visibleOnMap !== undefined)
    row.cnc_visible_mapa = court.visibleOnMap;
  if (court.blockReservations !== undefined)
    row.cnc_bloquear_reservas = court.blockReservations;
  if (court.likesCount !== undefined) row.cnc_likes_count = court.likesCount;
  if (court.verified !== undefined) row.cnc_verificada = court.verified;
  if (court.sportId !== undefined) row.cnc_deporte = court.sportId;
  if (court.adminId !== undefined) row.cnc_administrador = court.adminId;

  return row;
}

export const CourtsDatasource = {
  async getAll(): Promise<Court[]> {
    const { data, error } = await db.from("canchas").select("*");
    if (error) throw error;
    return (data as CourtsRow[]).map(mapRowToCourt);
  },

  async getById(id: number): Promise<Court> {
    const { data, error } = await db
      .from("canchas")
      .select("*")
      .eq("cnc_id", id)
      .single();
    if (error) throw error;
    return mapRowToCourt(data as CourtsRow);
  },

  async getByAdminId(adminId: number): Promise<Court[]> {
    const { data, error } = await db
      .from("canchas")
      .select("*")
      .eq("cnc_administrador", adminId);
    if (error) throw error;
    return (data as CourtsRow[]).map(mapRowToCourt);
  },

  async getNearby(
    lat: number,
    lng: number,
    radiusKm: number = 10,
  ): Promise<Court[]> {
    // Using RPC function or manual filtering
    // This is a simplified implementation
    const { data, error } = await db
      .from("canchas")
      .select("*")
      .eq("cnc_visible_mapa", "SI")
      .eq("cnc_activa", "SI");
    if (error) throw error;

    // Distance filtering would be done with PostGIS on the backend
    return (data as CourtsRow[]).map(mapRowToCourt);
  },

  async getBySportId(sportId: number): Promise<Court[]> {
    const { data, error } = await db
      .from("canchas")
      .select("*")
      .eq("cnc_deporte", sportId)
      .eq("cnc_activa", "SI");
    if (error) throw error;
    return (data as CourtsRow[]).map(mapRowToCourt);
  },

  async create(court: Omit<Court, "id">): Promise<Court> {
    const payload = mapCourtToRow(court);
    const { data, error } = await db
      .from("canchas")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourt(data as CourtsRow);
  },

  async update(id: number, court: Partial<Court>): Promise<Court> {
    const payload = mapCourtToRow(court);
    const { data, error } = await db
      .from("canchas")
      .update(payload)
      .eq("cnc_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourt(data as CourtsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("canchas").delete().eq("cnc_id", id);
    if (error) throw error;
  },
};
