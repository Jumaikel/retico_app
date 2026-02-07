/**
 * CourtService
 * Servicio para coordinar la creaciÃƒÂ³n/ediciÃƒÂ³n de canchas con sus imÃƒÂ¡genes y horarios
 */

import { CourtsRepositoryImpl } from "@/datasources/repositories/courts.repository.impl";
import { CourtImagesRepositoryImpl } from "@/datasources/repositories/court_images.repository.impl";
import { CourtSchedulesRepositoryImpl } from "@/datasources/repositories/court_schedules.repository.impl";
import { getPublicCourtImageUrl } from "@/lib/supabase/storage";
import { canCreateCourt, canCreateVerifiedCourt } from "@/features/plans/services/plans.service";
import { YesNo } from "@/types";
import type { Court } from "@/types/entities/court.entity";
import type { CourtImage } from "@/types/entities/court_image.entity";
import type { CourtSchedule } from "@/types/entities/court_schedule.entity";
import type { CourtUpsertPayload } from "../utils/courtMappers";

/**
 * Resultado de la operaciÃƒÂ³n de crear/editar cancha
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
   * Crear una nueva cancha con sus imÃƒÂ¡genes y horarios
   */
  async createCourt(payload: CourtUpsertPayload): Promise<CourtUpsertResult> {
    try {
      // 0. Verificar lÃƒÂ­mites del plan si hay adminId
      if (payload.court.adminId) {
        const userCourts = await this.courtsRepo.getByAdminId(
          payload.court.adminId,
        );
        const { canCreate, maxCourts } = await canCreateCourt(
          payload.court.adminId,
          userCourts.length,
        );

        if (!canCreate) {
          throw new Error(
            `Has alcanzado el lÃƒÂ­mite de canchas de tu plan (${maxCourts} canchas). Para crear mÃƒÂ¡s canchas, actualiza tu suscripciÃƒÂ³n.`,
          );
        }

        // Si hay lÃƒÂ­mite y el usuario estÃƒÂ¡ cerca o en el lÃƒÂ­mite, crear como inactiva
        if (maxCourts !== null) {
          const activeCourts = userCourts.filter((c) => c.active === "SI");
          if (activeCourts.length >= maxCourts) {
            // Forzar cancha como inactiva si ya alcanzÃƒÂ³ el lÃƒÂ­mite de activas
            payload.court.active = YesNo.NO;
          }
        }

        // Verificar si el plan permite crear canchas verificadas
        const canVerify = await canCreateVerifiedCourt(payload.court.adminId);
        payload.court.verified = canVerify ? YesNo.YES : YesNo.NO;
      } else {
        // Si no hay adminId, crear como no verificada
        payload.court.verified = YesNo.NO;
      }

      // 1. Crear la cancha
      const court = await this.courtsRepo.create(payload.court);

      // 2. Subir imÃƒÂ¡genes locales al storage con el courtId correcto
      let images: CourtImage[] = [];
      if (payload.images.length > 0) {
        const uploadedImages = await Promise.all(
          payload.images.map(async (img, index) => {
            const imageNumber = index + 1;

            // Verificar si la URL es local (file://, content://, etc.)
            const isLocalFile =
              img.url.startsWith("file://") ||
              img.url.startsWith("content://") ||
              !img.url.startsWith("http");

            if (isLocalFile) {
              try {
                console.log(
                  `Ã°Å¸â€œÂ¤ [COURT_SERVICE] Subiendo imagen local ${imageNumber}:`,
                  img.url,
                );

                // Convertir URI local a ArrayBuffer
                const response = await fetch(img.url);
                const blob = await response.blob();
                const arrayBuffer = await new Promise<ArrayBuffer>(
                  (resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      if (reader.result instanceof ArrayBuffer) {
                        resolve(reader.result);
                      } else {
                        reject(
                          new Error("Failed to convert blob to ArrayBuffer"),
                        );
                      }
                    };
                    reader.onerror = reject;
                    reader.readAsArrayBuffer(blob);
                  },
                );

                // Subir al storage
                const path = `canchas/${court.id}/${court.id}_${imageNumber}.jpg`;
                const { data, error } = await this.uploadToStorage(
                  path,
                  arrayBuffer,
                );

                if (error) throw error;

                // Obtener URL pÃƒÂºblica
                const finalUrl = getPublicCourtImageUrl(path);

                return {
                  url: finalUrl,
                  name: img.name || `${court.id}_${imageNumber}.jpg`,
                  path: path,
                  courtId: court.id,
                };
              } catch (error) {
                console.error(
                  `Error subiendo imagen local ${imageNumber}:`,
                  error,
                );
                throw error;
              }
            }

            // Si ya es una URL remota, usar tal cual
            return {
              ...img,
              courtId: court.id,
            };
          }),
        );

        // Crear registros en la BD con las URLs finales
        images = await this.imagesRepo.bulkCreate(uploadedImages);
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
    } catch (error: any) {
      console.error("Error creating court:", error);
      
      // Si el error es sobre lÃƒÂ­mites del plan, re-lanzarlo tal cual
      if (error.message && error.message.includes("lÃƒÂ­mite de canchas")) {
        throw error;
      }
      
      // Para otros errores, lanzar mensaje genÃƒÂ©rico
      throw new Error("No se pudo crear la cancha. Intente nuevamente.");
    }
  }

  /**
   * Helper para subir archivo al storage
   */
  private async uploadToStorage(path: string, arrayBuffer: ArrayBuffer) {
    const { supabase } = await import("@/lib/supabase/client");
    return await supabase.storage.from("canchas").upload(path, arrayBuffer, {
      upsert: true,
      contentType: "image/jpeg",
    });
  }

  /**
   * Actualizar una cancha existente con sus imÃƒÂ¡genes y horarios
   */
  async updateCourt(
    courtId: number,
    payload: CourtUpsertPayload,
  ): Promise<CourtUpsertResult> {
    try {
      // 1. Actualizar la cancha
      const court = await this.courtsRepo.update(courtId, payload.court);

      // 2. Manejar las imÃƒÂ¡genes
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
   * Actualizar imÃƒÂ¡genes de una cancha
   * - Elimina las imÃƒÂ¡genes que ya no estÃƒÂ¡n en el payload
   * - Crea las nuevas imÃƒÂ¡genes
   * - Mantiene las existentes
   */
  private async updateCourtImages(
    courtId: number,
    newImages: CourtUpsertPayload["images"],
  ): Promise<CourtImage[]> {
    // Obtener imÃƒÂ¡genes actuales
    const currentImages = await this.imagesRepo.getByCourtId(courtId);

    // Identificar imÃƒÂ¡genes a eliminar (las que no estÃƒÂ¡n en el nuevo payload)
    const newImageIds = newImages
      .filter((img) => img.id)
      .map((img) => img.id!.toString());
    const imagesToDelete = currentImages.filter(
      (img) => !newImageIds.includes(img.id.toString()),
    );

    // Eliminar imÃƒÂ¡genes obsoletas
    for (const img of imagesToDelete) {
      await this.imagesRepo.delete(img.id);
    }

    // Identificar y crear nuevas imÃƒÂ¡genes (las que no tienen id)
    const imagesToCreate = newImages.filter((img) => !img.id);
    let createdImages: CourtImage[] = [];
    if (imagesToCreate.length > 0) {
      const imagesWithCourtId = imagesToCreate.map((img) => ({
        ...img,
        courtId,
      }));
      createdImages = await this.imagesRepo.bulkCreate(imagesWithCourtId);
    }

    // Combinar imÃƒÂ¡genes existentes que se mantienen con las nuevas
    const remainingImages = currentImages.filter((img) =>
      newImageIds.includes(img.id.toString()),
    );

    return [...remainingImages, ...createdImages];
  }

  /**
   * Actualizar horarios de una cancha
   * - Elimina los horarios que ya no estÃƒÂ¡n en el payload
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
   * Obtener una cancha con sus imÃƒÂ¡genes y horarios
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
