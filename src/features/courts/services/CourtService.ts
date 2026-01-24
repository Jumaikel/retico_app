/**
 * CourtService
 * Servicio para coordinar la creación/edición de canchas con sus imágenes y horarios
 */

import { CourtsRepositoryImpl } from "@/datasources/repositories/courts.repository.impl";
import { CourtImagesRepositoryImpl } from "@/datasources/repositories/court_images.repository.impl";
import { CourtSchedulesRepositoryImpl } from "@/datasources/repositories/court_schedules.repository.impl";
import type { Court } from "@/types/entities/court.entity";
import type { CourtImage } from "@/types/entities/court_image.entity";
import type { CourtSchedule } from "@/types/entities/court_schedule.entity";
import type { CourtUpsertPayload } from "../utils/courtMappers";

/**
 * Resultado de la operación de crear/editar cancha
 */
export interface CourtUpsertResult {
  court: Court;
  images: CourtImage[];
  schedules: CourtSchedule[];
}

export class CourtService {
  private courtsRepo = new CourtsRepositoryImpl();
  private imagesRepo = new CourtImagesRepositoryImpl();
  private schedulesRepo = new CourtSchedulesRepositoryImpl();

  /**
   * Crear una nueva cancha con sus imágenes y horarios
   */
  async createCourt(payload: CourtUpsertPayload): Promise<CourtUpsertResult> {
    try {
      // 1. Crear la cancha
      const court = await this.courtsRepo.create(payload.court);

      // 2. Crear las imágenes asociadas
      let images: CourtImage[] = [];
      if (payload.images.length > 0) {
        const imagesWithCourtId = payload.images.map((img) => ({
          ...img,
          courtId: court.id,
        }));
        images = await this.imagesRepo.bulkCreate(imagesWithCourtId);
      }

      // 3. Crear los horarios asociados
      let schedules: CourtSchedule[] = [];
      if (payload.schedules.length > 0) {
        const schedulesWithCourtId = payload.schedules.map((schedule) => ({
          ...schedule,
          courtId: court.id,
        }));
        schedules = await this.schedulesRepo.bulkCreate(schedulesWithCourtId);
      }

      return { court, images, schedules };
    } catch (error) {
      console.error("Error creating court:", error);
      throw new Error("No se pudo crear la cancha. Intente nuevamente.");
    }
  }

  /**
   * Actualizar una cancha existente con sus imágenes y horarios
   */
  async updateCourt(
    courtId: number,
    payload: CourtUpsertPayload,
  ): Promise<CourtUpsertResult> {
    try {
      // 1. Actualizar la cancha
      const court = await this.courtsRepo.update(courtId, payload.court);

      // 2. Manejar las imágenes
      const images = await this.updateCourtImages(courtId, payload.images);

      // 3. Manejar los horarios
      const schedules = await this.updateCourtSchedules(
        courtId,
        payload.schedules,
      );

      return { court, images, schedules };
    } catch (error) {
      console.error("Error updating court:", error);
      throw new Error("No se pudo actualizar la cancha. Intente nuevamente.");
    }
  }

  /**
   * Actualizar imágenes de una cancha
   * - Elimina las imágenes que ya no están en el payload
   * - Crea las nuevas imágenes
   * - Mantiene las existentes
   */
  private async updateCourtImages(
    courtId: number,
    newImages: CourtUpsertPayload["images"],
  ): Promise<CourtImage[]> {
    // Obtener imágenes actuales
    const currentImages = await this.imagesRepo.getByCourtId(courtId);

    // Identificar imágenes a eliminar (las que no están en el nuevo payload)
    const newImageIds = newImages
      .filter((img) => img.id)
      .map((img) => img.id!.toString());
    const imagesToDelete = currentImages.filter(
      (img) => !newImageIds.includes(img.id.toString()),
    );

    // Eliminar imágenes obsoletas
    for (const img of imagesToDelete) {
      await this.imagesRepo.delete(img.id);
    }

    // Identificar y crear nuevas imágenes (las que no tienen id)
    const imagesToCreate = newImages.filter((img) => !img.id);
    let createdImages: CourtImage[] = [];
    if (imagesToCreate.length > 0) {
      const imagesWithCourtId = imagesToCreate.map((img) => ({
        ...img,
        courtId,
      }));
      createdImages = await this.imagesRepo.bulkCreate(imagesWithCourtId);
    }

    // Combinar imágenes existentes que se mantienen con las nuevas
    const remainingImages = currentImages.filter((img) =>
      newImageIds.includes(img.id.toString()),
    );

    return [...remainingImages, ...createdImages];
  }

  /**
   * Actualizar horarios de una cancha
   * - Elimina los horarios que ya no están en el payload
   * - Crea los nuevos horarios
   * - Actualiza los existentes si hay cambios
   */
  private async updateCourtSchedules(
    courtId: number,
    newSchedules: CourtUpsertPayload["schedules"],
  ): Promise<CourtSchedule[]> {
    // Obtener horarios actuales
    const currentSchedules = await this.schedulesRepo.getByCourtId(courtId);

    // Identificar horarios a eliminar
    const newScheduleIds = newSchedules
      .filter((s) => s.id)
      .map((s) => s.id!.toString());
    const schedulesToDelete = currentSchedules.filter(
      (s) => !newScheduleIds.includes(s.id.toString()),
    );

    // Eliminar horarios obsoletos
    for (const schedule of schedulesToDelete) {
      await this.schedulesRepo.delete(schedule.id);
    }

    // Actualizar horarios existentes
    const schedulesToUpdate = newSchedules.filter((s) => s.id);
    const updatedSchedules: CourtSchedule[] = [];
    for (const schedule of schedulesToUpdate) {
      const updated = await this.schedulesRepo.update(
        Number(schedule.id),
        schedule,
      );
      updatedSchedules.push(updated);
    }

    // Crear nuevos horarios
    const schedulesToCreate = newSchedules.filter((s) => !s.id);
    let createdSchedules: CourtSchedule[] = [];
    if (schedulesToCreate.length > 0) {
      const schedulesWithCourtId = schedulesToCreate.map((s) => ({
        ...s,
        courtId,
      }));
      createdSchedules =
        await this.schedulesRepo.bulkCreate(schedulesWithCourtId);
    }

    return [...updatedSchedules, ...createdSchedules];
  }

  /**
   * Obtener una cancha con sus imágenes y horarios
   */
  async getCourtWithDetails(courtId: number): Promise<CourtUpsertResult> {
    try {
      const [court, images, schedules] = await Promise.all([
        this.courtsRepo.getById(courtId),
        this.imagesRepo.getByCourtId(courtId),
        this.schedulesRepo.getByCourtId(courtId),
      ]);

      return { court, images, schedules };
    } catch (error) {
      console.error("Error fetching court details:", error);
      throw new Error("No se pudo cargar la cancha. Intente nuevamente.");
    }
  }
}

// Exportar instancia singleton
export const courtService = new CourtService();
