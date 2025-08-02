import {
  Notification,
  NotificationUser,
} from '../interfaces/notification.interface';

export class createNotificationDto {
  userId: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

export class createUserNotificationDto implements NotificationUser {
  id: string;
  socketId: string;
  userId: string;
}