import { db } from "./supabase_db";
import type { ReportAggregateData } from "@/types/repositories/reports.repository";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";

type ReservationsRow = {
  rsv_id: number;
  rsv_fecha: string;
  rsv_hora_inicio: string;
  rsv_hora_fin: string;
  rsv_estado?: string | null;
  rsv_fecha_creacion?: string | null;
  rsv_precio_hora: number;
  rsv_pago?: number | null;
  rsv_necesita_rival: string;
  rsv_comentario?: string | null;
  rsv_reservador: number;
  rsv_cancha: number;
  rsv_reto?: number | null;
};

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
  cnc_deporte: number;
  cnc_administrador?: number | null;
};

type SportsRow = {
  dpr_id: number;
  dpr_nombre: string;
};

function mapRowToReservation(row: ReservationsRow): Reservation {
  return {
    id: row.rsv_id,
    date: row.rsv_fecha,
    startTime: row.rsv_hora_inicio,
    endTime: row.rsv_hora_fin,
    status: (row.rsv_estado as any) ?? null,
    createdAt: row.rsv_fecha_creacion ?? null,
    pricePerHour: row.rsv_precio_hora,
    payment: row.rsv_pago ?? null,
    needsOpponent: row.rsv_necesita_rival as any,
    comment: row.rsv_comentario ?? null,
    bookerId: row.rsv_reservador,
    courtId: row.rsv_cancha,
    challengeId: row.rsv_reto ?? null,
  };
}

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
    sportId: row.cnc_deporte,
    adminId: row.cnc_administrador ?? null,
  };
}

function mapRowToSport(row: SportsRow): Sport {
  return {
    id: row.dpr_id,
    name: row.dpr_nombre,
  };
}

export const ReportsDatasource = {
  /**
   * Obtiene todas las canchas y sus reservas para un administrador
   * filtradas por rango de fechas
   */
  async getReportData(
    adminId: number,
    startDate: string,
    endDate: string,
  ): Promise<ReportAggregateData> {
    // 1. Obtener todas las canchas del administrador
    const { data: courtsData, error: courtsError } = await db
      .from("canchas")
      .select("*")
      .eq("cnc_administrador", adminId);

    if (courtsError) throw courtsError;

    const courts: Court[] = (courtsData as CourtsRow[]).map(mapRowToCourt);
    const courtIds = courts.map((court) => court.id);

    // Si no hay canchas, retornar data vacía
    if (courtIds.length === 0) {
      return {
        courts: [],
        reservations: [],
        sports: [],
      };
    }

    // 2. Obtener todas las reservas de esas canchas en el rango de fechas
    const { data: reservationsData, error: reservationsError } = await db
      .from("reservas")
      .select("*")
      .in("rsv_cancha", courtIds)
      .gte("rsv_fecha", startDate)
      .lte("rsv_fecha", endDate)
      .order("rsv_fecha", { ascending: false });

    if (reservationsError) throw reservationsError;

    const reservations: Reservation[] = (
      reservationsData as ReservationsRow[]
    ).map(mapRowToReservation);

    // 3. Obtener los deportes únicos de las canchas
    const sportIds = [...new Set(courts.map((court) => court.sportId))];
    const { data: sportsData, error: sportsError } = await db
      .from("deportes")
      .select("*")
      .in("dpr_id", sportIds);

    if (sportsError) throw sportsError;

    const sports: Sport[] = (sportsData as SportsRow[]).map(mapRowToSport);

    return {
      courts,
      reservations,
      sports,
    };
  },
};
