import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { EmailStrategy, SmsStrategy, PushStrategy, WhatsAppStrategy, NotificationStrategy } from './notification-channel.strategy';
import { NotificationChannel } from '../prisma-types';

@Injectable()
export class NotificationsService {
  private strategies: Map<NotificationChannel, NotificationStrategy> = new Map();
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private email: EmailStrategy,
    private sms: SmsStrategy,
    private push: PushStrategy,
    private whatsapp: WhatsAppStrategy,
  ) {
    this.strategies.set('EMAIL', email);
    this.strategies.set('SMS', sms);
    this.strategies.set('PUSH', push);
    this.strategies.set('WHATSAPP', whatsapp);
  }

  async send(tenantId: string, userId: string, title: string, body: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      this.logger.error(`User ${userId} not found for notification`);
      return;
    }

    const preferredChannels = user.preferredNotifications.split(',') as NotificationChannel[];
    
    for (const channel of preferredChannels) {
      const strategy = this.strategies.get(channel);
      if (!strategy) continue;

      let recipient = '';
      if (channel === 'EMAIL') recipient = user.email;
      else if (channel === 'SMS' || channel === 'WHATSAPP') recipient = '+966500000000'; // Mock/Fallback Saudi number
      else if (channel === 'PUSH') recipient = 'mock-fcm-device-token';

      try {
        const success = await strategy.send({ recipient, title, body });
        await this.prisma.notification.create({
          data: {
            tenantId,
            userId,
            title,
            body,
            channel,
            status: success ? 'SENT' : 'FAILED',
            sentAt: success ? new Date() : null,
          },
        });
      } catch (err) {
        this.logger.error(`Failed to send notification via ${channel}: ${err.message}`);
        await this.prisma.notification.create({
          data: {
            tenantId,
            userId,
            title,
            body,
            channel,
            status: 'FAILED',
          },
        });
      }
    }
  }

  // Escalation flow: Alert next-level manager if primary officer does not respond
  async escalate(tenantId: string, primaryOfficerId: string, title: string, body: string) {
    this.logger.log(`Escalating alert from primary officer: ${primaryOfficerId}`);
    
    // Find Tenant's Super Admin
    const superAdmin = await this.prisma.user.findFirst({
      where: { tenantId, role: 'SUPER_ADMIN' },
    });

    if (superAdmin) {
      await this.send(tenantId, superAdmin.id, `[ESCALATION] ${title}`, `Escalation notice: Primary officer did not acknowledge. Original message: ${body}`);
    }
  }
}
