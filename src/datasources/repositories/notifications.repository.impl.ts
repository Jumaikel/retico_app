import type { NotificationsRepository } from "@/types/repositories/notifications.repository";
import type { Notification } from "@/types/entities/notification.entity";
import { NotificationsDatasource } from "@/datasources/supabase/notifications.datasource";

export class NotificationsRepositoryImpl implements NotificationsRepository {
  getAll(): Promise<Notification[]> {
    return NotificationsDatasource.getAll();
  }

  getById(id: number): Promise<Notification> {
    return NotificationsDatasource.getById(id);
  }

  getByUserId(userId: number): Promise<Notification[]> {
    return NotificationsDatasource.getByUserId(userId);
  }

  getByUserIdPaginated(
    userId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<Notification[]> {
    return NotificationsDatasource.getByUserIdPaginated(userId, options);
  }

  getUnreadByUserId(userId: number): Promise<Notification[]> {
    return NotificationsDatasource.getUnreadByUserId(userId);
  }

  countUnread(userId: number): Promise<number> {
    return NotificationsDatasource.countUnread(userId);
  }

  create(notification: Omit<Notification, "id">): Promise<Notification> {
    return NotificationsDatasource.create(notification);
  }

  update(
    id: number,
    notification: Partial<Notification>,
  ): Promise<Notification> {
    return NotificationsDatasource.update(id, notification);
  }

  markAsRead(id: number): Promise<Notification> {
    return NotificationsDatasource.markAsRead(id);
  }

  markAllAsReadByUserId(userId: number): Promise<void> {
    return NotificationsDatasource.markAllAsReadByUserId(userId);
  }

  delete(id: number): Promise<void> {
    return NotificationsDatasource.delete(id);
  }
}
