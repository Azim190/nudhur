import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { VisitStatus, VisitType, Severity, FindingStatus, DocumentType, DocumentStatus } from '../prisma-types';

@Injectable()
export class VisitsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
  ) {}

  // ==================== VISITS ====================

  async createVisit(tenantId: string, userId: string, data: any, ip?: string, ua?: string) {
    const visit = await this.prisma.visit.create({
      data: {
        tenantId,
        branchId: data.branchId,
        type: data.type as VisitType,
        scheduledAt: new Date(data.scheduledAt),
        status: (data.status as VisitStatus) || VisitStatus.SCHEDULED,
        notes: data.notes,
      },
      include: {
        branch: true,
      },
    });

    await this.audit.log({
      tenantId,
      userId,
      action: 'VISIT_CREATE',
      entity: 'Visit',
      entityId: visit.id,
      details: `Scheduled visit for branch ${visit.branch.name} on ${visit.scheduledAt.toISOString()}`,
      ipAddress: ip,
      userAgent: ua,
    });

    // Send immediate alert to branch officers
    const officers = [visit.branch.primaryOfficerId, visit.branch.backupOfficerId];
    for (const officerId of officers) {
      await this.notifications.send(
        tenantId,
        officerId,
        `New Inspection Scheduled`,
        `A Civil Defense visit (${visit.type}) has been scheduled for branch "${visit.branch.name}" on ${visit.scheduledAt.toLocaleDateString()}. Please prepare necessary files.`,
      );
    }

    return visit;
  }

  async findAllVisits(tenantId: string) {
    return this.prisma.visit.findMany({
      where: { tenantId },
      include: {
        branch: {
          select: { id: true, name: true, address: true },
        },
        findings: true,
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  async findOneVisit(tenantId: string, id: string) {
    const visit = await this.prisma.visit.findFirst({
      where: { id, tenantId },
      include: {
        branch: {
          include: {
            primaryOfficer: { select: { firstName: true, lastName: true, email: true } },
            backupOfficer: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        findings: {
          include: {
            owner: { select: { firstName: true, lastName: true, email: true } },
            photos: true,
          },
        },
      },
    });
    if (!visit) {
      throw new NotFoundException('Visit not found');
    }
    return visit;
  }

  async updateVisit(tenantId: string, id: string, userId: string, data: any, ip?: string, ua?: string) {
    const visitExists = await this.prisma.visit.findFirst({ where: { id, tenantId }, include: { branch: true } });
    if (!visitExists) {
      throw new NotFoundException('Visit not found');
    }

    const updateData: any = {};
    if (data.type !== undefined) updateData.type = data.type as VisitType;
    if (data.scheduledAt !== undefined) updateData.scheduledAt = new Date(data.scheduledAt);
    if (data.status !== undefined) updateData.status = data.status as VisitStatus;
    if (data.notes !== undefined) updateData.notes = data.notes;

    const updated = await this.prisma.visit.update({
      where: { id },
      data: updateData,
    });

    await this.audit.log({
      tenantId,
      userId,
      action: 'VISIT_UPDATE',
      entity: 'Visit',
      entityId: id,
      details: `Updated visit status to ${updated.status}`,
      ipAddress: ip,
      userAgent: ua,
    });

    return updated;
  }

  async removeVisit(tenantId: string, id: string, userId: string, ip?: string, ua?: string) {
    const visitExists = await this.prisma.visit.findFirst({ where: { id, tenantId }, include: { branch: true } });
    if (!visitExists) {
      throw new NotFoundException('Visit not found');
    }

    await this.prisma.visit.delete({ where: { id } });

    await this.audit.log({
      tenantId,
      userId,
      action: 'VISIT_DELETE',
      entity: 'Visit',
      entityId: id,
      details: `Deleted scheduled visit for branch: ${visitExists.branch.name}`,
      ipAddress: ip,
      userAgent: ua,
    });

    return { message: 'Visit deleted successfully' };
  }

  // ==================== FINDINGS ====================

  async createFinding(tenantId: string, userId: string, data: any, ip?: string, ua?: string) {
    const visit = await this.prisma.visit.findFirst({ where: { id: data.visitId, tenantId }, include: { branch: true } });
    if (!visit) {
      throw new NotFoundException('Visit not found');
    }

    const finding = await this.prisma.finding.create({
      data: {
        tenantId,
        visitId: data.visitId,
        description: data.description,
        severity: data.severity as Severity,
        status: FindingStatus.OPEN,
        ownerId: data.ownerId,
        deadline: new Date(data.deadline),
      },
      include: {
        owner: true,
      },
    });

    if (data.photos && Array.isArray(data.photos)) {
      await this.prisma.findingPhoto.createMany({
        data: data.photos.map((photoUrl: string) => ({
          findingId: finding.id,
          photoUrl,
        })),
      });
    }

    await this.audit.log({
      tenantId,
      userId,
      action: 'FINDING_CREATE',
      entity: 'Finding',
      entityId: finding.id,
      details: `Logged finding: "${finding.description.substring(0, 50)}..." for visit ${visit.id}`,
      ipAddress: ip,
      userAgent: ua,
    });

    // Notify finding owner
    await this.notifications.send(
      tenantId,
      finding.ownerId,
      `Safety Corrective Action Assigned`,
      `You have been assigned a safety finding: "${finding.description}" with severity ${finding.severity}. Corrective deadline: ${finding.deadline.toLocaleDateString()}.`,
    );

    return finding;
  }

  async updateFindingStatus(tenantId: string, id: string, userId: string, data: any, ip?: string, ua?: string) {
    const finding = await this.prisma.finding.findFirst({ where: { id, tenantId } });
    if (!finding) {
      throw new NotFoundException('Finding not found');
    }

    const updated = await this.prisma.finding.update({
      where: { id },
      data: {
        status: data.status as FindingStatus,
      },
    });

    await this.audit.log({
      tenantId,
      userId,
      action: 'FINDING_STATUS_UPDATE',
      entity: 'Finding',
      entityId: id,
      details: `Updated finding status to ${updated.status}`,
      ipAddress: ip,
      userAgent: ua,
    });

    return updated;
  }

  async getFindingsList(tenantId: string) {
    return this.prisma.finding.findMany({
      where: { tenantId },
      include: {
        owner: { select: { firstName: true, lastName: true } },
        visit: {
          select: {
            id: true,
            branch: { select: { id: true, name: true } },
          },
        },
        photos: true,
      },
      orderBy: { deadline: 'asc' },
    });
  }

  // ==================== DOCUMENTS ====================

  async uploadDocument(tenantId: string, userId: string, data: any, ip?: string, ua?: string) {
    const doc = await this.prisma.document.create({
      data: {
        tenantId,
        branchId: data.branchId,
        title: data.title,
        type: data.type as DocumentType,
        fileUrl: data.fileUrl,
        expiryDate: new Date(data.expiryDate),
        status: DocumentStatus.VALID,
        uploadedById: userId,
      },
      include: {
        branch: true,
      },
    });

    await this.audit.log({
      tenantId,
      userId,
      action: 'DOCUMENT_UPLOAD',
      entity: 'Document',
      entityId: doc.id,
      details: `Uploaded compliance file: "${doc.title}" for branch ${doc.branch.name}`,
      ipAddress: ip,
      userAgent: ua,
    });

    return doc;
  }

  async findAllDocuments(tenantId: string) {
    return this.prisma.document.findMany({
      where: { tenantId },
      include: {
        branch: { select: { name: true } },
      },
      orderBy: { expiryDate: 'asc' },
    });
  }

  // ==================== SYSTEM CRON (Alerts/Countdown) ====================

  // Method to check all upcoming visits and send alerts (30d, 14d, 7d, 3d, day-of)
  async checkUpcomingVisitsAndAlert(tenantId: string) {
    const now = new Date();
    const futureLimit = new Date();
    futureLimit.setDate(now.getDate() + 31);

    const visits = await this.prisma.visit.findMany({
      where: {
        tenantId,
        status: VisitStatus.SCHEDULED,
        scheduledAt: { gte: now, lte: futureLimit },
      },
      include: {
        branch: true,
      },
    });

    for (const visit of visits) {
      const diffMs = visit.scheduledAt.getTime() - now.getTime();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      // Trigger warning on exactly 30, 14, 7, 3, or 0 days remaining
      if ([30, 14, 7, 3, 0].includes(diffDays)) {
        const title = `Civil Defense Visit: ${diffDays === 0 ? 'TODAY' : `in ${diffDays} Days`}`;
        const body = `Reminder: Branch "${visit.branch.name}" has an upcoming Civil Defense inspection (${visit.type}) scheduled on ${visit.scheduledAt.toLocaleDateString()}. Please ensure licenses and certificates are archived and available.`;

        await this.notifications.send(tenantId, visit.branch.primaryOfficerId, title, body);
        await this.notifications.send(tenantId, visit.branch.backupOfficerId, title, body);

        // If the visit is today and uncompleted, and it's afternoon, escalate
        if (diffDays === 0) {
          // Trigger a secondary escalation alert in 4 hours if status isn't COMPLETED (Simulated in queues)
        }
      }
    }
  }

  // Method to check expiring licenses/compliance docs
  async checkDocumentExpirations(tenantId: string) {
    const now = new Date();
    const threshold = new Date();
    threshold.setDate(now.getDate() + 30);

    const docs = await this.prisma.document.findMany({
      where: {
        tenantId,
        expiryDate: { lte: threshold },
        status: { not: DocumentStatus.EXPIRED },
      },
      include: {
        branch: true,
      },
    });

    for (const doc of docs) {
      const isExpired = doc.expiryDate < now;
      const status = isExpired ? DocumentStatus.EXPIRED : DocumentStatus.EXPIRING;

      await this.prisma.document.update({
        where: { id: doc.id },
        data: { status },
      });

      const title = isExpired ? `EXPIRED: ${doc.title}` : `EXPIRING SOON: ${doc.title}`;
      const body = `Branch "${doc.branch.name}" compliance document "${doc.title}" (${doc.type}) ${
        isExpired ? 'expired on' : 'will expire on'
      } ${doc.expiryDate.toLocaleDateString()}. Action required immediately.`;

      // Notify branch officers
      await this.notifications.send(tenantId, doc.branch.primaryOfficerId, title, body);
      await this.notifications.send(tenantId, doc.branch.backupOfficerId, title, body);
    }
  }
}
