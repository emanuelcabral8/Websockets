import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';

import { NotificationService } from './notification.service';

import {
  createNotificationDto,
  createUserNotificationDto,
} from 'src/dto/notification.dto';
import { NotificationUser } from 'src/interfaces/notification.interface';

import { randomUUID } from 'crypto';

type userId = Omit<NotificationUser, 'socketId' | 'id'>;

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;
  private connectedUsers: Map<string, NotificationUser> = new Map();
  constructor(private readonly notificationService: NotificationService) {}

  handleConnection(client: Socket) {
    console.log(`Cliente conectado: ${client.id}`);
  }
  handleDisconnect(client: Socket) {
    this.connectedUsers.delete(client.id);
    console.log(`Cliente desconectado: ${client.id}`);
  }

  @SubscribeMessage('send_notification')
  handlesendNotification(@MessageBody() payload: createNotificationDto) {
    console.log('Payload recibido:', payload);
    const notification = this.notificationService.createNotification(payload);
    this.server.to(payload.userId).emit('new_notification', notification )
    const unreadCount = this.notificationService.getUnreadCount(payload.userId)
    this.server.to(payload.userId).emit('unread_count', unreadCount)
    console.log(`Notificación enviada al cliente ${notification.userId}`);
  }

  @SubscribeMessage('register')
  handleRegister(client: Socket, payload: userId) {
    const userInfo: createUserNotificationDto = {
      id: randomUUID(),
      socketId: client.id,
      userId: payload.userId,
    };
    client.join(payload.userId);
    this.connectedUsers.set(client.id,userInfo)
    console.log(`Cliente ${payload.userId} se ha registrado correctamente`);
    this.server.to(payload.userId).emit('register_success', payload.userId);
  }

  @SubscribeMessage('mark_as_read')
  handleMarkAsRead(
    @MessageBody() data: { userId: string; notificationId: string },
  ) {
    const updatedNotification = this.notificationService.markAsRead(
      data.userId,
      data.notificationId,
    );
    const unreadCount = this.notificationService.getUnreadCount(data.userId)
    this.server.to(data.userId).emit('unread_count', unreadCount)
  }

}
