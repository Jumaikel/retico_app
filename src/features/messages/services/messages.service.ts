/**
 * Messages Service
 * Capa de servicio para el módulo de mensajes
 * Conecta con los repositorios existentes y provee lógica de negocio
 */

import { db } from "@/datasources/supabase/supabase_db";
import { MatchApplicationMessagesDatasource } from "@/datasources/supabase/match_application_messages.datasource";
import { ReservationMessagesDatasource } from "@/datasources/supabase/reservation_messages.datasource";
import {
  checkProfanity,
  PROFANITY_ERROR_MESSAGE,
} from "../utils/profanityFilter";
import type {
  ChatListItem,
  ChatMessage,
  ChatHeaderData,
  PaginatedMessages,
  MessagesPaginationParams,
  SendMessageResult,
  ChatChallengeInfo,
  ChatReservationInfo,
} from "../types/chat.types";
import type { YesNo } from "@/types/enums/UserRole";
import { YesNo as YesNoEnum } from "@/types/enums/UserRole";

// ============================================================================
// CONSTANTES
// ============================================================================

/** Mensaje de sistema para indicar inicio de conversación */
export const SYSTEM_CONTEXT_MESSAGE_PREFIX = "📋 Conversación sobre reto:";

// ============================================================================
// TIPOS INTERNOS PARA QUERIES
// ============================================================================

interface MessageQueryRow {
  rpm_id: number;
  rpm_mensaje: string;
  rpm_fecha: string;
  rpm_leido: string;
  rpm_postulacion: number;
  rpm_usuario: number;
}

// ============================================================================
// FUNCIONES HELPER
// ============================================================================

function getInitialsFromName(name: string, lastName?: string | null): string {
  const first = name?.charAt(0)?.toUpperCase() || "";
  const last = lastName?.charAt(0)?.toUpperCase() || "";
  return first + last || "??";
}

function mapRowToMessage(row: MessageQueryRow): ChatMessage {
  return {
    id: row.rpm_id,
    message: row.rpm_mensaje,
    date: row.rpm_fecha,
    read: row.rpm_leido as YesNo,
    applicationId: row.rpm_postulacion,
    userId: row.rpm_usuario,
  };
}

// ============================================================================
// SERVICIO PRINCIPAL
// ============================================================================

export const MessagesService = {
  /**
   * Obtiene la lista de chats para un usuario según el tipo
   * @param userId ID del usuario
   * @param chatType Tipo de chat: 'proposals' o 'reservations'
   */
  async getChatsForUser(
    userId: number,
    chatType: "proposals" | "reservations" = "proposals",
  ): Promise<ChatListItem[]> {
    if (chatType === "reservations") {
      return this.getReservationChatsForUser(userId);
    }
    return this.getProposalChatsForUser(userId);
  },

  /**
   * Obtiene la lista de chats de PROPUESTAS para un usuario
   * Un \"chat\" = una postulación (rto_postulaciones) donde el usuario participa
   *
   * Participa si:
   * - Es el autor de la postulación (rtp_usuario)
   * - Es el dueño de la reserva asociada al reto
   */
  async getProposalChatsForUser(userId: number): Promise<ChatListItem[]> {
    // 1) Obtener postulaciones (campos básicos, sin dependencias en names de constraints)
    const { data: applicationsRaw, error: appError } = await db
      .from("reto_postulaciones")
      .select("rtp_id, rtp_estado, rtp_usuario, rtp_reto, rtp_fecha")
      .order("rtp_fecha", { ascending: false });

    if (appError) throw appError;

    const applications = (applicationsRaw as any[]) || [];

    if (applications.length === 0) return [];

    const applicationIds = applications.map((a) => a.rtp_id);
    const retoIds = Array.from(new Set(applications.map((a) => a.rtp_reto)));

    // 2) Obtener información de los retos para verificar expiración
    const { data: retosRaw, error: retosError } = await db
      .from("retos")
      .select("rto_id, rto_expira_en")
      .in("rto_id", retoIds);

    if (retosError) throw retosError;

    const retosByIdMap = new Map<number, any>();
    const now = new Date();

    for (const reto of retosRaw || []) {
      retosByIdMap.set(reto.rto_id, reto);
    }

    // Filtrar aplicaciones de retos no expirados
    const nonExpiredApplications = applications.filter((app) => {
      const reto = retosByIdMap.get(app.rtp_reto);
      if (!reto || !reto.rto_expira_en) return false;

      // Verificar si el reto no ha expirado
      const expirationDate = new Date(reto.rto_expira_en);
      return expirationDate > now;
    });

    if (nonExpiredApplications.length === 0) return [];

    const nonExpiredAppIds = nonExpiredApplications.map((a) => a.rtp_id);
    const nonExpiredRetoIds = Array.from(
      new Set(nonExpiredApplications.map((a) => a.rtp_reto)),
    );

    // 3) Incluir postulaciones donde el usuario ya envió mensajes (asegura que veas chats donde participaste)
    const { data: userMsgApps } = await db
      .from("reto_postulacion_mensajes")
      .select("rpm_postulacion")
      .eq("rpm_usuario", userId)
      .in("rpm_postulacion", nonExpiredAppIds);

    const msgAppIds = new Set(
      (userMsgApps || []).map((m: any) => m.rpm_postulacion),
    );

    // 4) Filtrar aplicaciones relevantes (soy postulante, soy reservador o he enviado mensajes)
    // Para chequear reservador necesitaremos traer reservas por reto
    const { data: reservasRaw, error: reservasError } = await db
      .from("reservas")
      .select(
        "rsv_id, rsv_reto, rsv_reservador, rsv_fecha, canchas (cnc_nombre)",
      )
      .in("rsv_reto", nonExpiredRetoIds);

    if (reservasError) throw reservasError;

    const reservas = (reservasRaw || []) as any[];
    const reservasByReto = new Map<number, any>();
    for (const r of reservas) reservasByReto.set(r.rsv_reto, r);

    const participatingApps = nonExpiredApplications.filter((app) => {
      if (app.rtp_usuario === userId) return true; // soy postulante
      const reserva = reservasByReto.get(app.rtp_reto);
      if (reserva && reserva.rsv_reservador === userId) return true; // soy dueño/reservador
      if (msgAppIds.has(app.rtp_id)) return true; // ya mandé mensajes en esta postulación
      return false;
    });

    if (participatingApps.length === 0) return [];

    // 5) Último mensaje por postulación (incluye rpm_usuario para detección de remitente)
    const { data: lastMessages, error: lastMsgError } = await db
      .from("reto_postulacion_mensajes")
      .select("rpm_postulacion, rpm_mensaje, rpm_fecha, rpm_usuario")
      .in(
        "rpm_postulacion",
        participatingApps.map((a) => a.rtp_id),
      )
      .order("rpm_fecha", { ascending: false });

    if (lastMsgError) throw lastMsgError;

    const lastMessageMap = new Map<
      number,
      { message: string; date: string; userId: number }
    >();
    for (const msg of lastMessages || []) {
      if (!lastMessageMap.has(msg.rpm_postulacion)) {
        lastMessageMap.set(msg.rpm_postulacion, {
          message: msg.rpm_mensaje,
          date: msg.rpm_fecha,
          userId: msg.rpm_usuario,
        });
      }
    }

    // 6) Unread counts
    const { data: unreadCounts, error: unreadError } = await db
      .from("reto_postulacion_mensajes")
      .select("rpm_postulacion")
      .in(
        "rpm_postulacion",
        participatingApps.map((a) => a.rtp_id),
      )
      .eq("rpm_leido", "NO")
      .neq("rpm_usuario", userId);

    if (unreadError) throw unreadError;

    const unreadMap = new Map<number, number>();
    for (const msg of unreadCounts || []) {
      const current = unreadMap.get(msg.rpm_postulacion) || 0;
      unreadMap.set(msg.rpm_postulacion, current + 1);
    }

    // 7) Determinar otros usuarios (collect ids y luego pedirlos en lote)
    const otherUserIds = new Set<number>();
    const tempOtherByApp = new Map<number, number>();

    for (const app of participatingApps) {
      const isApplicant = app.rtp_usuario === userId;
      const reserva = reservasByReto.get(app.rtp_reto);

      let otherId: number | null = null;

      if (isApplicant && reserva) {
        otherId = reserva.rsv_reservador;
      } else if (isApplicant && !reserva) {
        // intentar usar remitente más reciente distinto a mí
        const last = lastMessageMap.get(app.rtp_id);
        if (last && last.userId !== userId) otherId = last.userId;
        else otherId = app.rtp_usuario; // fallback
      } else {
        // no soy postulante -> mostrar postulante como otro usuario
        otherId = app.rtp_usuario;
      }

      if (otherId) {
        tempOtherByApp.set(app.rtp_id, otherId);
        otherUserIds.add(otherId);
      }
    }

    // 8) Traer datos de usuarios en lote
    const usersById = new Map<number, any>();
    if (otherUserIds.size > 0) {
      const { data: usersRaw, error: usersError } = await db
        .from("usuarios")
        .select("usr_id, usr_nombre, usr_apellido, usr_foto_perfil")
        .in("usr_id", Array.from(otherUserIds));

      if (usersError) throw usersError;
      for (const u of usersRaw || []) usersById.set(u.usr_id, u);
    }

    // 9) Construir lista de chats
    const chats: ChatListItem[] = participatingApps.map((app) => {
      const otherId = tempOtherByApp.get(app.rtp_id) || app.rtp_usuario;
      const user = usersById.get(otherId) || null;
      const lastMsg = lastMessageMap.get(app.rtp_id);
      const unread = unreadMap.get(app.rtp_id) || 0;

      const challengeInfo: ChatChallengeInfo | null =
        ((): ChatChallengeInfo | null => {
          const reserva = reservasByReto.get(app.rtp_reto);
          return reserva
            ? {
                challengeId: app.rtp_reto,
                reservationId: reserva.rsv_id || null,
                courtName: reserva?.canchas?.cnc_nombre || null,
                date: reserva?.rsv_fecha || null,
                message: null,
              }
            : {
                challengeId: app.rtp_reto,
                reservationId: null,
                courtName: null,
                date: null,
                message: null,
              };
        })();

      return {
        chatId: app.rtp_id,
        otherUser: {
          id: otherId,
          name: user ? user.usr_nombre : "Usuario",
          lastName: user ? user.usr_apellido : null,
          avatar: user ? user.usr_foto_perfil : null,
        },
        lastMessage: lastMsg?.message || null,
        lastMessageAt: lastMsg?.date || app.rtp_fecha,
        unreadCount: unread,
        challengeInfo,
        applicationStatus: app.rtp_estado,
        chatType: "proposals" as const,
      };
    });

    // Ordenar por fecha de último mensaje (más reciente primero)
    chats.sort((a, b) => {
      const dateA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
      const dateB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
      return dateB - dateA;
    });

    return chats;
  },

  /**
   * Obtiene la lista de chats de RESERVAS para un usuario
   * Un "chat" = una reserva (reservas) donde el usuario participa
   *
   * Participa si:
   * - Es el reservador (rsv_reservador)
   * - Es el administrador de la cancha asociada
   */
  async getReservationChatsForUser(userId: number): Promise<ChatListItem[]> {
    // 1) Obtener todas las reservas
    const { data: reservationsRaw, error: reservationsError } = await db
      .from("reservas")
      .select(
        "rsv_id, rsv_estado, rsv_reservador, rsv_cancha, rsv_fecha, rsv_hora_inicio, canchas (cnc_nombre, cnc_administrador)",
      )
      .order("rsv_fecha", { ascending: false });

    if (reservationsError) throw reservationsError;

    const reservations = (reservationsRaw as any[]) || [];

    if (reservations.length === 0) return [];

    const reservationIds = reservations.map((r) => r.rsv_id);

    // 2) Obtener solo reservas donde el usuario ha enviado mensajes
    const { data: userMsgReservations } = await db
      .from("reserva_mensajes")
      .select("rsm_reserva")
      .eq("rsm_usuario", userId)
      .in("rsm_reserva", reservationIds);

    const msgReservationIds = new Set(
      (userMsgReservations || []).map((m: any) => m.rsm_reserva),
    );

    // 3) Filtrar reservas relevantes (soy reservador, soy admin de la cancha o he enviado mensajes)
    const participatingReservations = reservations.filter((reserva) => {
      if (reserva.rsv_reservador === userId) return true; // soy reservador
      const adminId = reserva.canchas?.cnc_administrador;
      if (adminId === userId) return true; // soy admin de la cancha
      if (msgReservationIds.has(reserva.rsv_id)) return true; // ya mandé mensajes
      return false;
    });

    if (participatingReservations.length === 0) return [];

    // 4) Obtener reservas que tienen al menos un mensaje
    const { data: allReservationMessages } = await db
      .from("reserva_mensajes")
      .select("rsm_reserva")
      .in(
        "rsm_reserva",
        participatingReservations.map((r) => r.rsv_id),
      );

    const reservationIdsWithMessages = new Set(
      (allReservationMessages || []).map((m: any) => m.rsm_reserva),
    );

    // Filtrar solo reservas con al menos un mensaje (cualquier participante puede haberlo enviado)
    const reservationsToShow = participatingReservations.filter((r) =>
      reservationIdsWithMessages.has(r.rsv_id),
    );

    if (reservationsToShow.length === 0) return [];

    // 5) Último mensaje por reserva (incluye rsm_usuario para detección de remitente)
    const { data: lastMessages, error: lastMsgError } = await db
      .from("reserva_mensajes")
      .select("rsm_reserva, rsm_mensaje, rsm_fecha, rsm_usuario")
      .in(
        "rsm_reserva",
        reservationsToShow.map((r) => r.rsv_id),
      )
      .order("rsm_fecha", { ascending: false });

    if (lastMsgError) throw lastMsgError;

    const lastMessageMap = new Map<
      number,
      { message: string; date: string; userId: number }
    >();
    for (const msg of lastMessages || []) {
      if (!lastMessageMap.has(msg.rsm_reserva)) {
        lastMessageMap.set(msg.rsm_reserva, {
          message: msg.rsm_mensaje,
          date: msg.rsm_fecha,
          userId: msg.rsm_usuario,
        });
      }
    }

    // 6) Unread counts
    const { data: unreadCounts, error: unreadError } = await db
      .from("reserva_mensajes")
      .select("rsm_reserva")
      .in(
        "rsm_reserva",
        reservationsToShow.map((r) => r.rsv_id),
      )
      .eq("rsm_leido", "NO")
      .neq("rsm_usuario", userId);

    if (unreadError) throw unreadError;

    const unreadMap = new Map<number, number>();
    for (const msg of unreadCounts || []) {
      const current = unreadMap.get(msg.rsm_reserva) || 0;
      unreadMap.set(msg.rsm_reserva, current + 1);
    }

    // 7) Determinar otros usuarios (collect ids y luego pedirlos en lote)
    const otherUserIds = new Set<number>();
    const tempOtherByReservation = new Map<number, number>();

    for (const reserva of reservationsToShow) {
      const isBooker = reserva.rsv_reservador === userId;
      const adminId = reserva.canchas?.cnc_administrador;

      let otherId: number | null = null;

      if (isBooker && adminId === userId) {
        // Soy ambos (reservador y admin) -> usar remitente más reciente distinto a mí
        const last = lastMessageMap.get(reserva.rsv_id);
        if (last && last.userId !== userId) otherId = last.userId;
        else otherId = reserva.rsv_reservador; // fallback
      } else if (isBooker) {
        // Soy reservador -> mostrar admin
        otherId = adminId;
      } else {
        // Soy admin -> mostrar reservador
        otherId = reserva.rsv_reservador;
      }

      if (otherId) {
        tempOtherByReservation.set(reserva.rsv_id, otherId);
        otherUserIds.add(otherId);
      }
    }

    // 8) Traer datos de usuarios en lote
    const usersById = new Map<number, any>();
    if (otherUserIds.size > 0) {
      const { data: usersRaw, error: usersError } = await db
        .from("usuarios")
        .select("usr_id, usr_nombre, usr_apellido, usr_foto_perfil")
        .in("usr_id", Array.from(otherUserIds));

      if (usersError) throw usersError;
      for (const u of usersRaw || []) usersById.set(u.usr_id, u);
    }

    // 9) Construir lista de chats
    const chats: ChatListItem[] = reservationsToShow.map((reserva) => {
      const otherId =
        tempOtherByReservation.get(reserva.rsv_id) || reserva.rsv_reservador;
      const user = usersById.get(otherId) || null;
      const lastMsg = lastMessageMap.get(reserva.rsv_id);
      const unread = unreadMap.get(reserva.rsv_id) || 0;

      const challengeInfo: ChatChallengeInfo | null = {
        challengeId: 0, // No aplica para reservas
        reservationId: reserva.rsv_id,
        courtName: reserva.canchas?.cnc_nombre || null,
        date: reserva.rsv_fecha || null,
        startTime: reserva.rsv_hora_inicio || null,
        message: null,
      };

      return {
        chatId: reserva.rsv_id,
        otherUser: {
          id: otherId,
          name: user ? user.usr_nombre : "Usuario",
          lastName: user ? user.usr_apellido : null,
          avatar: user ? user.usr_foto_perfil : null,
        },
        lastMessage: lastMsg?.message || null,
        lastMessageAt: lastMsg?.date || reserva.rsv_fecha,
        unreadCount: unread,
        challengeInfo,
        applicationStatus: reserva.rsv_estado,
        chatType: "reservations" as const,
      };
    });

    // Ordenar por fecha de último mensaje (más reciente primero)
    chats.sort((a, b) => {
      const dateA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
      const dateB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
      return dateB - dateA;
    });

    return chats;
  },

  /**
   * Obtiene el header de un chat específico
   */
  async getChatHeader(
    chatId: number,
    currentUserId: number,
  ): Promise<ChatHeaderData | null> {
    // Obtener datos básicos de la postulación
    const { data: appRaw, error: appError } = await db
      .from("reto_postulaciones")
      .select("rtp_id, rtp_estado, rtp_usuario, rtp_reto")
      .eq("rtp_id", chatId)
      .single();

    if (appError || !appRaw) return null;

    const app = appRaw as any;

    const isApplicant = app.rtp_usuario === currentUserId;

    // Intentar obtener reserva asociada al reto
    const { data: reservaRaw, error: reservaError } = await db
      .from("reservas")
      .select("rsv_id, rsv_reservador, rsv_fecha, canchas (cnc_nombre)")
      .eq("rsv_reto", app.rtp_reto)
      .limit(1);

    if (reservaError) throw reservaError;
    const reserva = (reservaRaw && reservaRaw[0]) || null;

    // Si no hay reserva, intentar obtener remitente más reciente distinto al currentUser
    let otherUserId: number | null = null;
    if (isApplicant) {
      if (reserva) otherUserId = reserva.rsv_reservador;
      else {
        const { data: lastMsgRaw } = await db
          .from("reto_postulacion_mensajes")
          .select("rpm_usuario")
          .eq("rpm_postulacion", chatId)
          .neq("rpm_usuario", currentUserId)
          .order("rpm_fecha", { ascending: false })
          .limit(1);
        otherUserId =
          lastMsgRaw && lastMsgRaw[0] ? lastMsgRaw[0].rpm_usuario : null;
      }
    } else {
      otherUserId = app.rtp_usuario;
    }

    // Traer datos del usuario que será mostrado en header
    let title: string;
    let subtitle: string | undefined;
    let avatarInitials: string;
    let avatarUrl: string | null = null;
    let averageRating: number | null = null;

    if (isApplicant) {
      // Mostrar info del organizador/cancha si hay reserva
      if (reserva) {
        title = reserva.canchas?.cnc_nombre || "Organizador";
        subtitle = "Conversación sobre tu postulación";
        avatarInitials = title.substring(0, 2).toUpperCase();
        
        // Obtener calificación promedio del reservador
        if (reserva.rsv_reservador) {
          const { data: ratings } = await db
            .from("calificaciones_jugador")
            .select("clj_puntuacion")
            .eq("clj_usuario", reserva.rsv_reservador);

          if (ratings && ratings.length > 0) {
            const sum = ratings.reduce(
              (acc: number, r: any) => acc + r.clj_puntuacion,
              0,
            );
            averageRating = sum / ratings.length;
          }
        }
      } else if (otherUserId) {
        const { data: userRaw } = await db
          .from("usuarios")
          .select("usr_id, usr_nombre, usr_apellido, usr_foto_perfil")
          .eq("usr_id", otherUserId)
          .limit(1);
        const user = userRaw && userRaw[0];
        title =
          `${user?.usr_nombre || "Usuario"} ${user?.usr_apellido || ""}`.trim();
        subtitle = "Conversación sobre tu postulación";
        avatarInitials = getInitialsFromName(
          user?.usr_nombre || "",
          user?.usr_apellido,
        );
        avatarUrl = user?.usr_foto_perfil || null;
        
        // Obtener calificación promedio del otro usuario
        const { data: ratings } = await db
          .from("calificaciones_jugador")
          .select("clj_puntuacion")
          .eq("clj_usuario", otherUserId);

        if (ratings && ratings.length > 0) {
          const sum = ratings.reduce(
            (acc: number, r: any) => acc + r.clj_puntuacion,
            0,
          );
          averageRating = sum / ratings.length;
        }
      } else {
        title = "Organizador";
        subtitle = "Conversación sobre tu postulación";
        avatarInitials = "OR";
      }
    } else {
      // Soy el dueño, mostrar info del postulante
      const { data: userRaw } = await db
        .from("usuarios")
        .select("usr_id, usr_nombre, usr_apellido, usr_foto_perfil")
        .eq("usr_id", app.rtp_usuario)
        .limit(1);
      const user = userRaw && userRaw[0];
      title =
        `${user?.usr_nombre || "Usuario"} ${user?.usr_apellido || ""}`.trim();
      subtitle = `Postulación: ${app.rtp_estado || "Pendiente"}`;
      avatarInitials = getInitialsFromName(
        user?.usr_nombre || "",
        user?.usr_apellido,
      );
      avatarUrl = user?.usr_foto_perfil || null;
      
      // Obtener calificación promedio del postulante
      const { data: ratings } = await db
        .from("calificaciones_jugador")
        .select("clj_puntuacion")
        .eq("clj_usuario", app.rtp_usuario);

      if (ratings && ratings.length > 0) {
        const sum = ratings.reduce(
          (acc: number, r: any) => acc + r.clj_puntuacion,
          0,
        );
        averageRating = sum / ratings.length;
      }
    }

    return {
      title,
      subtitle,
      avatarInitials,
      avatarUrl,
      rating: averageRating,
      applicationStatus: app.rtp_estado,
    };
  },

  /**
   * Verifica si un usuario tiene acceso a un chat
   */
  async canAccessChat(chatId: number, userId: number): Promise<boolean> {
    // Obtener datos básicos de postulación
    const { data: appRaw, error: appError } = await db
      .from("reto_postulaciones")
      .select("rtp_usuario, rtp_reto")
      .eq("rtp_id", chatId)
      .single();

    if (appError || !appRaw) return false;

    const app = appRaw as any;

    // Es el postulante
    if (app.rtp_usuario === userId) return true;

    // Es el dueño de la reserva asociada al reto
    const { data: reservaRaw } = await db
      .from("reservas")
      .select("rsv_reservador")
      .eq("rsv_reto", app.rtp_reto)
      .limit(1);

    const reserva = reservaRaw && reservaRaw[0];
    if (reserva && reserva.rsv_reservador === userId) return true;

    // Si el usuario ha enviado mensajes en este chat -> acceso permitido
    const { data: hasMsg } = await db
      .from("reto_postulacion_mensajes")
      .select("rpm_id")
      .eq("rpm_postulacion", chatId)
      .eq("rpm_usuario", userId)
      .limit(1);

    if (hasMsg && hasMsg.length > 0) return true;

    return false;
  },

  /**
   * Obtiene los mensajes de un chat con paginación
   */
  async getChatMessages(
    chatId: number,
    params: MessagesPaginationParams = {},
  ): Promise<PaginatedMessages> {
    const { pageSize = 50, cursor } = params;

    let query = db
      .from("reto_postulacion_mensajes")
      .select("*")
      .eq("rpm_postulacion", chatId)
      .order("rpm_fecha", { ascending: true })
      .limit(pageSize + 1); // +1 para saber si hay más

    if (cursor) {
      query = query.gt("rpm_fecha", cursor);
    }

    const { data, error } = await query;

    if (error) throw error;

    const rows = data as MessageQueryRow[];
    const hasMore = rows.length > pageSize;
    const messages = rows.slice(0, pageSize).map(mapRowToMessage);
    const nextCursor = hasMore ? messages[messages.length - 1]?.date : null;

    return {
      messages,
      nextCursor,
      hasMore,
    };
  },

  /**
   * Envía un mensaje a un chat
   * Incluye validación de profanidad y permisos
   */
  async sendMessage(
    chatId: number,
    userId: number,
    messageText: string,
  ): Promise<SendMessageResult> {
    // 1. Validar texto no vacío
    const trimmedText = messageText.trim();
    if (!trimmedText) {
      return {
        success: false,
        error: "El mensaje no puede estar vacío",
      };
    }

    // 2. Verificar permisos
    const hasAccess = await this.canAccessChat(chatId, userId);
    if (!hasAccess) {
      return {
        success: false,
        error: "No tienes permiso para enviar mensajes en esta conversación",
      };
    }

    // 3. Verificar profanidad
    const profanityCheck = checkProfanity(trimmedText);
    if (profanityCheck.hasProfanity) {
      return {
        success: false,
        error: PROFANITY_ERROR_MESSAGE,
      };
    }

    // 4. Crear mensaje
    try {
      const newMessage = await MatchApplicationMessagesDatasource.create({
        message: trimmedText,
        read: YesNoEnum.NO,
        applicationId: chatId,
        userId,
      });

      return {
        success: true,
        message: {
          id: newMessage.id,
          message: newMessage.message,
          date: newMessage.date || new Date().toISOString(),
          read: newMessage.read || YesNoEnum.NO,
          applicationId: newMessage.applicationId,
          userId: newMessage.userId,
        },
      };
    } catch (error) {
      console.error("Error sending message:", error);
      return {
        success: false,
        error: "Error al enviar el mensaje. Intenta de nuevo.",
      };
    }
  },

  /**
   * Marca todos los mensajes recibidos en un chat como leídos
   */
  async markChatAsRead(chatId: number, userId: number): Promise<void> {
    // Solo marcar como leídos los mensajes que NO fueron enviados por el usuario
    const { error } = await db
      .from("reto_postulacion_mensajes")
      .update({ rpm_leido: "SI" })
      .eq("rpm_postulacion", chatId)
      .eq("rpm_leido", "NO")
      .neq("rpm_usuario", userId);

    if (error) {
      console.error("Error marking messages as read:", error);
      throw error;
    }
  },

  /**
   * Obtiene el conteo total de mensajes no leídos para un usuario
   */
  async getTotalUnreadCount(userId: number): Promise<number> {
    // Primero obtener las postulaciones donde participa el usuario
    const chats = await this.getChatsForUser(userId);
    return chats.reduce((total, chat) => total + chat.unreadCount, 0);
  },

  /**
   * Obtiene información completa del contexto del reto para un chat
   * Incluye: cancha, fecha, hora, deporte, estado de postulación
   */
  async getChallengeContext(
    chatId: number,
    currentUserId: number,
  ): Promise<ChatChallengeInfo | null> {
    // Obtener datos de la postulación
    const { data: appRaw, error: appError } = await db
      .from("reto_postulaciones")
      .select("rtp_id, rtp_reto, rtp_usuario, rtp_estado")
      .eq("rtp_id", chatId)
      .single();

    if (appError || !appRaw) return null;

    const app = appRaw as any;

    // Obtener datos del reto
    const { data: retoRaw } = await db
      .from("retos")
      .select("rto_id, rto_mensaje, rto_max_jugadores")
      .eq("rto_id", app.rtp_reto)
      .single();

    const reto = retoRaw as any;

    // Obtener reserva y cancha asociadas
    const { data: reservaRaw } = await db
      .from("reservas")
      .select(
        `
        rsv_id, 
        rsv_fecha, 
        rsv_hora_inicio, 
        rsv_reservador,
        canchas (cnc_id, cnc_nombre),
        deportes (dpt_id, dpt_nombre)
      `,
      )
      .eq("rsv_reto", app.rtp_reto)
      .single();

    const reserva = reservaRaw as any;

    return {
      challengeId: app.rtp_reto,
      reservationId: reserva?.rsv_id || null,
      courtName: reserva?.canchas?.cnc_nombre || null,
      date: reserva?.rsv_fecha || null,
      startTime: reserva?.rsv_hora_inicio || null,
      sportName: reserva?.deportes?.dpt_nombre || null,
      message: reto?.rto_mensaje || null,
    };
  },

  /**
   * Obtiene información completa del contexto de la reserva para un chat
   * Incluye: cancha, fecha, hora inicio y fin, deporte, estado
   */
  async getReservationContext(
    reservationId: number,
  ): Promise<ChatReservationInfo | null> {
    // Obtener datos de la reserva
    const { data: reservaRaw, error: reservaError } = await db
      .from("reservas")
      .select(
        `
        rsv_id,
        rsv_fecha,
        rsv_hora_inicio,
        rsv_hora_fin,
        rsv_estado,
        canchas (
          cnc_id,
          cnc_nombre,
          cnc_deporte,
          deportes:cnc_deporte (dpr_id, dpr_nombre)
        )
      `,
      )
      .eq("rsv_id", reservationId)
      .single();

    if (reservaError || !reservaRaw) {
      console.error("Error fetching reservation context:", reservaError);
      return null;
    }

    const reserva = reservaRaw as any;

    return {
      reservationId: reserva.rsv_id,
      courtName: reserva.canchas?.cnc_nombre || null,
      date: reserva.rsv_fecha || null,
      startTime: reserva.rsv_hora_inicio || null,
      endTime: reserva.rsv_hora_fin || null,
      sportName: reserva.canchas?.deportes?.dpr_nombre || null,
      reservationStatus: reserva.rsv_estado || null,
    };
  },

  /**
   * Envía un mensaje inicial automático con contexto del reto
   * Solo se envía si el chat no tiene mensajes previos
   *
   * @returns true si se envió el mensaje, false si ya había mensajes
   */
  async sendInitialContextMessage(
    chatId: number,
    userId: number,
    challengeContext: {
      courtName?: string | null;
      date?: string | null;
      sportName?: string | null;
    },
  ): Promise<{ sent: boolean; error?: string }> {
    // Verificar si ya hay mensajes en el chat
    const { data: existingMessages } = await db
      .from("reto_postulacion_mensajes")
      .select("rpm_id")
      .eq("rpm_postulacion", chatId)
      .limit(1);

    if (existingMessages && existingMessages.length > 0) {
      // Ya hay mensajes, no enviar mensaje inicial
      return { sent: false };
    }

    // Construir mensaje de contexto
    const parts: string[] = [];
    if (challengeContext.sportName) {
      parts.push(`🏆 ${challengeContext.sportName}`);
    }
    if (challengeContext.courtName) {
      parts.push(`📍 ${challengeContext.courtName}`);
    }
    if (challengeContext.date) {
      const dateObj = new Date(challengeContext.date);
      const formatted = dateObj.toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      parts.push(`📅 ${formatted}`);
    }

    const contextMessage = `${SYSTEM_CONTEXT_MESSAGE_PREFIX}\n${parts.join("\n")}\n\n¡Hola! Me interesa participar en este reto. ¿Podemos coordinar los detalles?`;

    // Enviar el mensaje
    try {
      await MatchApplicationMessagesDatasource.create({
        message: contextMessage,
        read: YesNoEnum.NO,
        applicationId: chatId,
        userId,
      });

      return { sent: true };
    } catch (error) {
      console.error("Error sending initial context message:", error);
      return { sent: false, error: "Error al enviar mensaje inicial" };
    }
  },

  /**
   * Verifica si un chat tiene mensajes
   */
  async chatHasMessages(chatId: number): Promise<boolean> {
    const { data } = await db
      .from("reto_postulacion_mensajes")
      .select("rpm_id")
      .eq("rpm_postulacion", chatId)
      .limit(1);

    return (data && data.length > 0) || false;
  },

  /**
   * Verifica si un usuario puede acceder a un chat según el tipo
   */
  async canAccessChatByType(
    chatId: number,
    userId: number,
    chatType: "proposals" | "reservations",
  ): Promise<boolean> {
    if (chatType === "reservations") {
      return this.canAccessReservationChat(chatId, userId);
    }
    return this.canAccessChat(chatId, userId);
  },

  /**
   * Verifica si un usuario puede acceder a un chat de reserva
   * Puede acceder si:
   * - Es el reservador de la reserva
   * - Es el administrador de la cancha
   * - Ha enviado mensajes en esta conversación
   */
  async canAccessReservationChat(
    reservationId: number,
    userId: number,
  ): Promise<boolean> {
    const { data: reservation } = await db
      .from("reservas")
      .select("rsv_reservador, rsv_cancha, canchas (cnc_administrador)")
      .eq("rsv_id", reservationId)
      .single();

    if (!reservation) return false;

    const isBooker = reservation.rsv_reservador === userId;
    const isAdmin = (reservation.canchas as any)?.cnc_administrador === userId;

    if (isBooker || isAdmin) return true;

    // Si el usuario ha enviado mensajes en este chat -> acceso permitido
    const { data: hasMsg } = await db
      .from("reserva_mensajes")
      .select("rsm_id")
      .eq("rsm_reserva", reservationId)
      .eq("rsm_usuario", userId)
      .limit(1);

    if (hasMsg && hasMsg.length > 0) return true;

    return false;
  },

  /**
   * Obtiene los mensajes de un chat según el tipo
   */
  async getChatMessagesByType(
    chatId: number,
    chatType: "proposals" | "reservations",
    params: MessagesPaginationParams = {},
  ): Promise<PaginatedMessages> {
    if (chatType === "reservations") {
      return this.getReservationChatMessages(chatId, params);
    }
    return this.getChatMessages(chatId, params);
  },

  /**
   * Obtiene los mensajes de un chat de reserva con paginación
   */
  async getReservationChatMessages(
    reservationId: number,
    params: MessagesPaginationParams = {},
  ): Promise<PaginatedMessages> {
    const { pageSize = 50, cursor } = params;

    let query = db
      .from("reserva_mensajes")
      .select("*")
      .eq("rsm_reserva", reservationId)
      .order("rsm_fecha", { ascending: true })
      .limit(pageSize + 1);

    if (cursor) {
      query = query.gt("rsm_fecha", cursor);
    }

    const { data, error } = await query;

    if (error) throw error;

    const rows = data as any[];
    const hasMore = rows.length > pageSize;
    const messages: ChatMessage[] = rows.slice(0, pageSize).map((row) => ({
      id: row.rsm_id,
      message: row.rsm_mensaje,
      date: row.rsm_fecha,
      read: row.rsm_leido as YesNo,
      applicationId: row.rsm_reserva, // usamos el mismo campo para compatibilidad
      userId: row.rsm_usuario,
    }));
    const nextCursor = hasMore ? messages[messages.length - 1]?.date : null;

    return {
      messages,
      nextCursor,
      hasMore,
    };
  },

  /**
   * Envía un mensaje según el tipo de chat
   */
  async sendMessageByType(
    chatId: number,
    userId: number,
    messageText: string,
    chatType: "proposals" | "reservations",
  ): Promise<SendMessageResult> {
    if (chatType === "reservations") {
      return this.sendReservationMessage(chatId, userId, messageText);
    }
    return this.sendMessage(chatId, userId, messageText);
  },

  /**
   * Envía un mensaje a un chat de reserva
   */
  async sendReservationMessage(
    reservationId: number,
    userId: number,
    messageText: string,
  ): Promise<SendMessageResult> {
    // 1. Validar texto no vacío
    const trimmedText = messageText.trim();
    if (!trimmedText) {
      return {
        success: false,
        error: "El mensaje no puede estar vacío",
      };
    }

    // 2. Verificar permisos
    const hasAccess = await this.canAccessReservationChat(
      reservationId,
      userId,
    );
    if (!hasAccess) {
      return {
        success: false,
        error: "No tienes permiso para enviar mensajes en esta conversación",
      };
    }

    // 3. Verificar profanidad
    const profanityCheck = checkProfanity(trimmedText);
    if (profanityCheck.hasProfanity) {
      return {
        success: false,
        error: PROFANITY_ERROR_MESSAGE,
      };
    }

    // 4. Crear mensaje
    try {
      const newMessage = await ReservationMessagesDatasource.create({
        message: trimmedText,
        read: YesNoEnum.NO,
        reservationId,
        userId,
      });

      return {
        success: true,
        message: {
          id: newMessage.id,
          message: newMessage.message,
          date: newMessage.date || new Date().toISOString(),
          read: newMessage.read || YesNoEnum.NO,
          applicationId: newMessage.reservationId, // compatibilidad
          userId: newMessage.userId,
        },
      };
    } catch (err) {
      console.error("Error sending reservation message:", err);
      return {
        success: false,
        error: "Error al enviar el mensaje",
      };
    }
  },

  /**
   * Obtiene el header de un chat según el tipo
   */
  async getChatHeaderByType(
    chatId: number,
    userId: number,
    chatType: "proposals" | "reservations",
  ): Promise<ChatHeaderData | null> {
    if (chatType === "reservations") {
      return this.getReservationChatHeader(chatId, userId);
    }
    return this.getChatHeader(chatId, userId);
  },

  /**
   * Obtiene el header de un chat de reserva
   */
  async getReservationChatHeader(
    reservationId: number,
    userId: number,
  ): Promise<ChatHeaderData | null> {
    const { data: reservation } = await db
      .from("reservas")
      .select(
        "rsv_id, rsv_reservador, rsv_cancha, canchas (cnc_nombre, cnc_administrador), usuarios!rsv_reservador (usr_id, usr_nombre, usr_apellido, usr_foto_perfil)",
      )
      .eq("rsv_id", reservationId)
      .single();

    if (!reservation) return null;

    const isBooker = reservation.rsv_reservador === userId;
    const adminId = (reservation.canchas as any)?.cnc_administrador;

    // Determinar con quién chateo
    let otherUser: any;
    let otherUserId: number;
    
    if (isBooker) {
      // Soy reservador -> necesito info del admin
      const { data: adminData } = await db
        .from("usuarios")
        .select("usr_id, usr_nombre, usr_apellido, usr_foto_perfil")
        .eq("usr_id", adminId)
        .single();
      otherUser = adminData;
      otherUserId = adminId;
    } else {
      // Soy admin -> info del reservador
      otherUser = (reservation as any).usuarios;
      otherUserId = reservation.rsv_reservador;
    }

    if (!otherUser) return null;

    // Obtener calificación promedio del otro usuario
    const { data: ratings } = await db
      .from("calificaciones_jugador")
      .select("clj_puntuacion")
      .eq("clj_usuario", otherUserId);

    let averageRating = null;
    if (ratings && ratings.length > 0) {
      const sum = ratings.reduce(
        (acc: number, r: any) => acc + r.clj_puntuacion,
        0,
      );
      averageRating = sum / ratings.length;
    }

    const fullName =
      `${otherUser.usr_nombre} ${otherUser.usr_apellido || ""}`.trim();

    return {
      title: fullName,
      subtitle: (reservation.canchas as any)?.cnc_nombre || "Reserva",
      avatarInitials: getInitialsFromName(
        otherUser.usr_nombre,
        otherUser.usr_apellido,
      ),
      avatarUrl: otherUser.usr_foto_perfil || null,
      online: false,
      rating: averageRating,
    };
  },

  /**
   * Marca mensajes como leídos según el tipo
   */
  async markMessagesAsReadByType(
    chatId: number,
    userId: number,
    chatType: "proposals" | "reservations",
  ): Promise<void> {
    if (chatType === "reservations") {
      await this.markReservationMessagesAsRead(chatId, userId);
    } else {
      await this.markChatAsRead(chatId, userId);
    }
  },

  /**
   * Marca mensajes de reserva como leídos
   */
  async markReservationMessagesAsRead(
    reservationId: number,
    userId: number,
  ): Promise<void> {
    await db
      .from("reserva_mensajes")
      .update({ rsm_leido: "SI" })
      .eq("rsm_reserva", reservationId)
      .eq("rsm_leido", "NO")
      .neq("rsm_usuario", userId);
  },
};

export default MessagesService;
