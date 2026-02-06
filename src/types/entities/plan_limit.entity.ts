import { YesNo } from "../enums/UserRole";

export interface PlanLimit {
  maxTeams?: number | null;
  showAds: YesNo;
  maxCourts?: number | null;
  verifiedCourts?: YesNo | null;
  planId: number;
}
