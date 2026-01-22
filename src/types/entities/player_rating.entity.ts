export interface PlayerRating {
  id: number;
  rating: number; // 1-5
  date?: string | null; // timestamp -> string ISO
  userId: number;
}
