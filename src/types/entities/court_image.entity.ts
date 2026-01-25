export interface CourtImage {
  id: number;
  url: string;
  name?: string | null;
  path?: string | null;
  courtId: number;
}
