import { db } from "./supabase.db";

import type { CourtComment } from "@/types/entities/court_comment.entity";

type CourtCommentsRow = {
  com_id: number;
  com_texto: string;
  com_anonimo: string;
  com_fecha?: string | null;
  com_cancha: number;
  com_usuario?: number | null;
};

function mapRowToCourtComment(row: CourtCommentsRow): CourtComment {
  return {
    id: row.com_id,
    text: row.com_texto,
    anonymous: row.com_anonimo as any,
    date: row.com_fecha ?? null,
    courtId: row.com_cancha,
    userId: row.com_usuario ?? null,
  };
}

function mapCourtCommentToRow(
  comment: Partial<CourtComment>,
): Partial<CourtCommentsRow> {
  const row: Partial<CourtCommentsRow> = {};

  if (comment.id !== undefined) row.com_id = comment.id;
  if (comment.text !== undefined) row.com_texto = comment.text;
  if (comment.anonymous !== undefined) row.com_anonimo = comment.anonymous;
  if (comment.date !== undefined) row.com_fecha = comment.date;
  if (comment.courtId !== undefined) row.com_cancha = comment.courtId;
  if (comment.userId !== undefined) row.com_usuario = comment.userId;

  return row;
}

export const CourtCommentsDatasource = {
  async getByCourtId(courtId: number): Promise<CourtComment[]> {
    const { data, error } = await db
      .from("comentarios_cancha")
      .select("*")
      .eq("com_cancha", courtId)
      .order("com_fecha", { ascending: false });
    if (error) throw error;
    return (data as CourtCommentsRow[]).map(mapRowToCourtComment);
  },

  async getById(id: number): Promise<CourtComment> {
    const { data, error } = await db
      .from("comentarios_cancha")
      .select("*")
      .eq("com_id", id)
      .single();
    if (error) throw error;
    return mapRowToCourtComment(data as CourtCommentsRow);
  },

  async create(
    comment: Omit<CourtComment, "id" | "date">,
  ): Promise<CourtComment> {
    const payload = mapCourtCommentToRow(comment);
    const { data, error } = await db
      .from("comentarios_cancha")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtComment(data as CourtCommentsRow);
  },

  async update(
    id: number,
    comment: Partial<CourtComment>,
  ): Promise<CourtComment> {
    const payload = mapCourtCommentToRow(comment);
    const { data, error } = await db
      .from("comentarios_cancha")
      .update(payload)
      .eq("com_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtComment(data as CourtCommentsRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("comentarios_cancha")
      .delete()
      .eq("com_id", id);
    if (error) throw error;
  },
};
