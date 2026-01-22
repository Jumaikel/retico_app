import { YesNo } from "../enums/UserRole";
import { ReservationStatus } from "../enums/ReservationStatus";

export interface Reservation {
  id: number;
  date: string; // date -> string format YYYY-MM-DD
  startTime: string; // time -> string format HH:mm:ss
  endTime: string; // time -> string format HH:mm:ss
  status?: ReservationStatus | null;
  createdAt?: string | null;
  pricePerHour: number;
  payment?: number | null;
  needsOpponent: YesNo;
  comment?: string | null;
  bookerId: number;
  courtId: number;
  challengeId?: number | null;
}
