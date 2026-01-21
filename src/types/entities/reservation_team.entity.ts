import { YesNo } from "./common";

export interface ReservationTeam {
  reservationId: number;
  teamId: number;
  present: YesNo;
}
