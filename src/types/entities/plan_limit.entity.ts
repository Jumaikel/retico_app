import { YesNo } from "./common";

export interface PlanLimit {
  maxTeams?: number | null;
  showAds: YesNo;
  maxCourts?: number | null;
  planId: number;
}
