import type { CourtImagesRepository } from "@/types/repositories/court_images.repository";
import type { CourtImage } from "@/types/entities/court_image.entity";
import { CourtImagesDatasource } from "@/datasources/supabase/court_images.datasource";

export class CourtImagesRepositoryImpl implements CourtImagesRepository {
  getByCourtId(courtId: number): Promise<CourtImage[]> {
    return CourtImagesDatasource.getByCourtId(courtId);
  }

  getById(id: number): Promise<CourtImage> {
    return CourtImagesDatasource.getById(id);
  }

  bulkCreate(images: Omit<CourtImage, "id">[]): Promise<CourtImage[]> {
    return CourtImagesDatasource.bulkCreate(images);
  }

  delete(id: number): Promise<void> {
    return CourtImagesDatasource.delete(id);
  }

  deleteByCourtId(courtId: number): Promise<void> {
    return CourtImagesDatasource.deleteByCourtId(courtId);
  }
}
