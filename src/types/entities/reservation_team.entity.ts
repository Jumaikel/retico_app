import { YesNo } from "../enums/UserRole";

export interface ReservationTeam {
  reservationId: number;
  teamId: number;
  present: YesNo;
}
