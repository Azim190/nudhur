import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { EmailStrategy, SmsStrategy, PushStrategy, WhatsAppStrategy } from './notification-channel.strategy';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [
    NotificationsService,
    PrismaService,
    EmailStrategy,
    SmsStrategy,
    PushStrategy,
    WhatsAppStrategy,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
