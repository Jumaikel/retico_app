import { YesNo } from "./common";

export interface Team {
  id: number;
  name: string;
  active?: YesNo | null;
  createdAt?: string | null;
  reputation?: number | null;
  creatorId: number;
}
