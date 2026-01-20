import type { CourtImage } from "@/types/entities/court_image.entity";

export interface CourtImagesRepository {
  getByCourtId(courtId: number): Promise<CourtImage[]>;
  getById(id: number): Promise<CourtImage>;
  bulkCreate(images: Omit<CourtImage, "id">[]): Promise<CourtImage[]>;
  delete(id: number): Promise<void>;
  deleteByCourtId(courtId: number): Promise<void>;
}
