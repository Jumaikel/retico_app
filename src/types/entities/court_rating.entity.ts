export interface CourtRating {
  id: number;
  rating: number; // 1-5
  date?: string | null;
  courtId: number;
  userId?: number | null;
}
