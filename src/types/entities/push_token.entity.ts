import { Platform } from "../enums";

/**
 * PushToken entity
 * Represents an Expo push token for a user's device
 */
export interface PushToken {
  id: number;
  userId: number;
  token: string; // ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
  deviceId?: string | null;
  platform?: Platform | null;
  active: boolean;
  lastUsedAt: string; // timestamptz -> string ISO
  createdAt: string; // timestamptz -> string ISO
  updatedAt: string; // timestamptz -> string ISO
}
