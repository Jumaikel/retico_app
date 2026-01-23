import { db } from "./supabase_db";

import type { CourtImage } from "@/types/entities/court_image.entity";

type CourtImagesRow = {
  img_id: number;
  img_url: string;
  img_nombre?: string | null;
  img_cancha: number;
};

function mapRowToCourtImage(row: CourtImagesRow): CourtImage {
  return {
    id: row.img_id,
    url: row.img_url,
    name: row.img_nombre ?? null,
    courtId: row.img_cancha,
  };
}

function mapCourtImageToRow(
  image: Partial<CourtImage>,
): Partial<CourtImagesRow> {
  const row: Partial<CourtImagesRow> = {};

  if (image.id !== undefined) row.img_id = image.id;
  if (image.url !== undefined) row.img_url = image.url;
  if (image.name !== undefined) row.img_nombre = image.name;
  if (image.courtId !== undefined) row.img_cancha = image.courtId;

  return row;
}

export const CourtImagesDatasource = {
  async getByCourtId(courtId: number): Promise<CourtImage[]> {
    const { data, error } = await db
      .from("imagenes_cancha")
      .select("*")
      .eq("img_cancha", courtId);
    if (error) throw error;
    return (data as CourtImagesRow[]).map(mapRowToCourtImage);
  },

  async getById(id: number): Promise<CourtImage> {
    const { data, error } = await db
      .from("imagenes_cancha")
      .select("*")
      .eq("img_id", id)
      .single();
    if (error) throw error;
    return mapRowToCourtImage(data as CourtImagesRow);
  },

  async create(image: Omit<CourtImage, "id">): Promise<CourtImage> {
    const payload = mapCourtImageToRow(image);
    const { data, error } = await db
      .from("imagenes_cancha")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtImage(data as CourtImagesRow);
  },

  async bulkCreate(images: Omit<CourtImage, "id">[]): Promise<CourtImage[]> {
    const payload = images.map(mapCourtImageToRow);
    const { data, error } = await db
      .from("imagenes_cancha")
      .insert(payload)
      .select("*");
    if (error) throw error;
    return (data as CourtImagesRow[]).map(mapRowToCourtImage);
  },

  async update(id: number, image: Partial<CourtImage>): Promise<CourtImage> {
    const payload = mapCourtImageToRow(image);
    const { data, error } = await db
      .from("imagenes_cancha")
      .update(payload)
      .eq("img_id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRowToCourtImage(data as CourtImagesRow);
  },

  async delete(id: number): Promise<void> {
    const { error } = await db
      .from("imagenes_cancha")
      .delete()
      .eq("img_id", id);
    if (error) throw error;
  },

  async deleteByCourtId(courtId: number): Promise<void> {
    const { error } = await db
      .from("imagenes_cancha")
      .delete()
      .eq("img_cancha", courtId);
    if (error) throw error;
  },
};
