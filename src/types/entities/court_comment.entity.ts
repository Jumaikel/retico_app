import { YesNo } from "../enums/UserRole";

export interface CourtComment {
  id: number;
  text: string;
  anonymous: YesNo;
  date?: string | null;
  courtId: number;
  userId?: number | null;
}
