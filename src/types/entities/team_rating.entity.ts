export interface TeamRating {
  id: number;
  rating: number; // 1-5
  date?: string | null;
  teamId: number;
}
