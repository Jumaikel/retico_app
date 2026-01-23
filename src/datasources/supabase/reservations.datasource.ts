import { db } from "./supabase_db";

import type { Reservation } from "@/types/entities/reservation.entity";
import type { ReservationStatus } from "@/types/enums/ReservationStatus";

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

function mapReservationToRow(
  reservation: Partial<Reservation>,
): Partial<ReservationsRow> {
  const row: Partial<ReservationsRow> = {};

  if (reservation.id !== undefined) row.rsv_id = reservation.id;
  if (reservation.date !== undefined) row.rsv_fecha = reservation.date;
  if (reservation.startTime !== undefined)
    row.rsv_hora_inicio = reservation.startTime;
  if (reservation.endTime !== undefined) row.rsv_hora_fin = reservation.endTime;
  if (reservation.status !== undefined) row.rsv_estado = reservation.status;
  if (reservation.createdAt !== undefined)
    row.rsv_fecha_creacion = reservation.createdAt;
  if (reservation.pricePerHour !== undefined)
    row.rsv_precio_hora = reservation.pricePerHour;
  if (reservation.payment !== undefined) row.rsv_pago = reservation.payment;
  if (reservation.needsOpponent !== undefined)
    row.rsv_necesita_rival = reservation.needsOpponent;
  if (reservation.comment !== undefined)
    row.rsv_comentario = reservation.comment;
  if (reservation.bookerId !== undefined)
    row.rsv_reservador = reservation.bookerId;
  if (reservation.courtId !== undefined) row.rsv_cancha = reservation.courtId;
  if (reservation.challengeId !== undefined)
    row.rsv_reto = reservation.challengeId;

  return row;
}

export const ReservationsDatasource = {
  async getAll(): Promise<Reservation[]> {
    const { data, error } = await db.from("reservas").select("*");
    if (error) throw error;
    return (data as ReservationsRow[]).map(mapRowToReservation);
  },

  async getById(id: number): Promise<Reservation> {
    const { data, error } = await db
      .from("reservas")
      .select("*")
      .eq("rsv_id", id)
      .single();
    if (error) throw error;
    return mapRowToReservation(data as ReservationsRow);
  },

  async getByBookerId(bookerId: number): Promise<Reservation[]> {
    const { data, error } = await db
      .from("reservas")
      .select("*")
      .eq("rsv_reservador", bookerId)
      .order("rsv_fecha", { ascending: false });
    if (error) throw error;
    return (data as ReservationsRow[]).map(mapRowToReservation);
  },

  async getByCourtId(courtId: number): Promise<Reservation[]> {
    const { data, error } = await db
      .from("reservas")
      .select("*")
      .eq("rsv_cancha", courtId)
      .order("rsv_fecha", { ascending: false });
    if (error) throw error;
    return (data as ReservationsRow[]).map(mapRowToReservation);
  },

  async getByDate(date: string, courtId?: number): Promise<Reservation[]> {
    let query = db.from("reservas").select("*").eq("rsv_fecha", date);

    if (courtId) {
      query = query.eq("rsv_cancha", courtId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data as ReservationsRow[]).map(mapRowToReservation);
  },

  async getNeedingOpponent(): Promise<Reservation[]> {
    const { data, error } = await db
      .from("reservas")
      .select("*")
      .eq("rsv_necesita_rival", "SI")
      .eq("rsv_estado", "ACEPTADA");
    if (error) throw error;
    return (data as ReservationsRow[]).map(mapRowToReservation);
  },

  async create(reservation: Omit<Reservation, "id">): Promise<Reservation> {
    const payload = mapReservationToRow(reservation);
    const { data, error } = await db
      .from("reservas")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToReservation(data as ReservationsRow);
  },

  async update(
    id: number,
    reservation: Partial<Reservation>,
  ): Promise<Reservation> {
    const payload = mapReservationToRow(reservation);
    const { data, error } = await db
      .from("reservas")
      .update(payload)
      .eq("rsv_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToReservation(data as ReservationsRow);
  },

  async updateStatus(
    id: number,
    status: ReservationStatus,
  ): Promise<Reservation> {
    const { data, error } = await db
      .from("reservas")
      .update({ rsv_estado: status })
      .eq("rsv_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToReservation(data as ReservationsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db.from("reservas").delete().eq("rsv_id", id);
    if (error) throw error;
  },

  /**
   * Get reservations by bookerId with server-side filtering and pagination
   * @param params - Filter parameters
   * @returns Paginated reservations
   */
  async getByBookerIdWithFilters(params: {
    userId: number;
    tab?: "upcoming" | "history" | "all";
    statuses?: string[];
    needsOpponent?: "ANY" | "YES" | "NO";
    searchQuery?: string;
    dateFrom?: string | null;
    dateTo?: string | null;
    pageSize?: number;
    offset?: number;
  }): Promise<{ data: Reservation[]; count: number }> {
    const {
      userId,
      tab = "all",
      statuses,
      needsOpponent = "ANY",
      searchQuery,
      dateFrom,
      dateTo,
      pageSize = 20,
      offset = 0,
    } = params;

    const today = new Date().toISOString().split("T")[0];

    // Build query
    let query = db
      .from("reservas")
      .select("*", { count: "exact" })
      .eq("rsv_reservador", userId);

    // Tab filter (temporal) - if dateFrom/dateTo are provided, they intersect with tab logic
    if (tab === "upcoming") {
      query = query.gte("rsv_fecha", today);
    } else if (tab === "history") {
      query = query.lt("rsv_fecha", today);
    }
    // tab === "all" -> no tab-based temporal filter

    // Date range filter (custom range)
    if (dateFrom) {
      query = query.gte("rsv_fecha", dateFrom);
    }
    if (dateTo) {
      query = query.lte("rsv_fecha", dateTo);
    }

    // Status filter
    if (statuses && statuses.length > 0) {
      query = query.in("rsv_estado", statuses);
    }

    // Needs opponent filter
    if (needsOpponent === "YES") {
      query = query.eq("rsv_necesita_rival", "SI");
    } else if (needsOpponent === "NO") {
      query = query.eq("rsv_necesita_rival", "NO");
    }
    // needsOpponent === "ANY" -> no filter

    // Search by court name (requires join with canchas table)
    if (searchQuery && searchQuery.trim()) {
      // First get court IDs matching the search
      const { data: courts } = await db
        .from("canchas")
        .select("cnc_id")
        .ilike("cnc_nombre", `%${searchQuery.trim()}%`);

      if (courts && courts.length > 0) {
        const courtIds = courts.map((c: { cnc_id: number }) => c.cnc_id);
        query = query.in("rsv_cancha", courtIds);
      } else {
        // No courts found, return empty result
        return { data: [], count: 0 };
      }
    }

    // Order by date descending (most recent first)
    query = query.order("rsv_fecha", { ascending: false });

    // Pagination
    const from = offset;
    const to = offset + pageSize - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      data: (data as ReservationsRow[]).map(mapRowToReservation),
      count: count ?? 0,
    };
  },
};
