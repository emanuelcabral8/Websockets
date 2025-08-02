import { Module } from '@nestjs/common';
import { NotificationService } from './notifications/notification/notification.service';
import { NotificationGateway } from './notifications/notification/notification.gateway';
import { NotificationModule } from './notifications/notification/notification.module';

@Module({
  imports: [NotificationModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
