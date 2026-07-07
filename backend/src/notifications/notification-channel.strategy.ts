import { Injectable, Logger } from '@nestjs/common';
import { NotificationChannel } from '../prisma-types';

export interface SendNotificationDto {
  recipient: string;
  title: string;
  body: string;
}

export interface NotificationStrategy {
  send(dto: SendNotificationDto): Promise<boolean>;
  getChannel(): NotificationChannel;
}

@Injectable()
export class EmailStrategy implements NotificationStrategy {
  private readonly logger = new Logger(EmailStrategy.name);
  async send(dto: SendNotificationDto): Promise<boolean> {
    this.logger.log(`[EMAIL] Sending mail to ${dto.recipient}: Title: "${dto.title}", Body: "${dto.body}"`);
    return true;
  }
  getChannel(): NotificationChannel {
    return 'EMAIL';
  }
}

@Injectable()
export class SmsStrategy implements NotificationStrategy {
  private readonly logger = new Logger(SmsStrategy.name);
  async send(dto: SendNotificationDto): Promise<boolean> {
    this.logger.log(`[SMS - Local Provider Gateway (Taqnyat/Unifonic Adapter)] Sending text to ${dto.recipient}: "${dto.title} - ${dto.body}"`);
    return true;
  }
  getChannel(): NotificationChannel {
    return 'SMS';
  }
}

@Injectable()
export class PushStrategy implements NotificationStrategy {
  private readonly logger = new Logger(PushStrategy.name);
  async send(dto: SendNotificationDto): Promise<boolean> {
    this.logger.log(`[PUSH - FCM] Dispatching to FCM Token: ${dto.recipient}: Title: "${dto.title}", Body: "${dto.body}"`);
    return true;
  }
  getChannel(): NotificationChannel {
    return 'PUSH';
  }
}

@Injectable()
export class WhatsAppStrategy implements NotificationStrategy {
  private readonly logger = new Logger(WhatsAppStrategy.name);
  async send(dto: SendNotificationDto): Promise<boolean> {
    this.logger.log(`[WHATSAPP - Business API] Sending message to ${dto.recipient}: "${dto.title} - ${dto.body}"`);
    return true;
  }
  getChannel(): NotificationChannel {
    return 'WHATSAPP';
  }
}
