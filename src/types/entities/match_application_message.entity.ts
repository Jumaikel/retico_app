import { YesNo } from "../enums/UserRole";

export interface MatchApplicationMessage {
  id: number;
  message: string;
  date?: string | null;
  read?: YesNo | null;
  applicationId: number;
  userId: number;
}
