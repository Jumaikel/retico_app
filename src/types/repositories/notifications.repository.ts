import type { Notification } from "@/types/entities/notification.entity";

export interface NotificationsRepository {
  getAll(): Promise<Notification[]>;
  getById(id: number): Promise<Notification>;
  getByUserId(userId: number): Promise<Notification[]>;
  getByUserIdPaginated(
    userId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<Notification[]>;
  getUnreadByUserId(userId: number): Promise<Notification[]>;
  countUnread(userId: number): Promise<number>;
  create(notification: Omit<Notification, "id">): Promise<Notification>;
  update(
    id: number,
    notification: Partial<Notification>,
  ): Promise<Notification>;
  markAsRead(id: number): Promise<Notification>;
  markAllAsReadByUserId(userId: number): Promise<void>;
  delete(id: number): Promise<void>;
}
