import { YesNo } from "../enums/UserRole";
import { CourtStatus } from "../enums/CourtStatus";

export interface Court {
  id: number;
  name: string;
  description?: string | null;
  address: string;
  latitude: number;
  longitude: number;
  pricePerHour: number;
  active?: YesNo | null;
  reputation?: number | null;
  countryCode: string;
  phone: string;
  status?: CourtStatus | null;
  visibleOnMap?: YesNo | null;
  blockReservations?: YesNo | null;
  likesCount?: number | null;
  verified?: YesNo | null;
  sportId: number;
  adminId?: number | null;
}
