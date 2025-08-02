import { Injectable } from '@nestjs/common';
import { NotificationGateway } from './notification.gateway';
import {
  createNotificationDto,
  createUserNotificationDto,
} from 'src/dto/notification.dto';
import { Notification } from 'src/interfaces/notification.interface';
import { randomUUID } from 'crypto';
@Injectable()
export class NotificationService {
  private users: Map<string, Map<string, Notification>> = new Map();

  createNotification(dto: createNotificationDto): Notification {
    const newNotification: Notification = {
      id: randomUUID(),
      read: false,
      timestamp: new Date(),
      userId: dto.userId,
      message: dto.message,
      type: dto.type,
    };
    if (!this.users.has(dto.userId)) {
      this.users.set(dto.userId, new Map());
    }
    const userNotifications = this.users.get(dto.userId);
    if (!userNotifications) {
      throw new Error(`Usuario no encontrado`);
    }
    userNotifications.set(newNotification.id, newNotification);
    return newNotification;
  }

  public findOne(userId: string, notificationId: string) {
    const userNotifications = this.users.get(userId);

    if (!userNotifications) {
      throw new Error(`Usuario no encontrado`);
    }

    const notification = userNotifications.get(notificationId);

    if (!notification) {
      throw new Error(
        `Notificación ${notificationId} no existe para el usuario ${userId}`,
      );
    }

    return notification;
  }
  
  public getUnreadCount(userId: string): number {
    const userNotifications = this.users.get(userId)
    if (!userNotifications) {
      throw new Error(`Usuario no encontrado`);
    }
    var unreadCount: number = 0
    userNotifications.forEach((value,key) => {
      if (value.read === false) {
        unreadCount++
      }
    })
    return unreadCount;
  }

  public markAsRead(userId: string, notificationId: string): Notification {
    const targetNotification = this.findOne(userId, notificationId);
    if (!targetNotification) {
      throw new Error(`Notificación no encontrada para el usuario ${userId}`);
    }
    targetNotification.read = true;
    const userNotifications = this.users.get(userId);

    if (userNotifications) {
      userNotifications.set(notificationId, targetNotification);
    }
    return targetNotification;
  }

}
