export interface Notification {
  id: number;
  type: string;
  entity?: string | null;
  entityId?: number | null;
  title: string;
  body?: string | null;
  readAt?: string | null; // timestamp -> string ISO
  createdAt?: string | null; // timestamp -> string ISO
  userId: number;
}
