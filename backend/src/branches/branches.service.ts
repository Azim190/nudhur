import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class BranchesService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async create(tenantId: string, userId: string, data: any, ip?: string, ua?: string) {
    const branch = await this.prisma.branch.create({
      data: {
        tenantId,
        name: data.name,
        address: data.address,
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        civilDefenseLicenseNumber: data.civilDefenseLicenseNumber,
        licenseIssueDate: new Date(data.licenseIssueDate),
        licenseExpiryDate: new Date(data.licenseExpiryDate),
        primaryOfficerId: data.primaryOfficerId,
        backupOfficerId: data.backupOfficerId,
      },
    });

    await this.audit.log({
      tenantId,
      userId,
      action: 'BRANCH_CREATE',
      entity: 'Branch',
      entityId: branch.id,
      details: `Created branch: ${branch.name}`,
      ipAddress: ip,
      userAgent: ua,
    });

    return branch;
  }

  async findAll(tenantId: string) {
    return this.prisma.branch.findMany({
      where: { tenantId },
      include: {
        primaryOfficer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        backupOfficer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const branch = await this.prisma.branch.findFirst({
      where: { id, tenantId },
      include: {
        primaryOfficer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        backupOfficer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
    if (!branch) {
      throw new NotFoundException('Branch not found');
    }
    return branch;
  }

  async update(tenantId: string, id: string, userId: string, data: any, ip?: string, ua?: string) {
    const branchExists = await this.prisma.branch.findFirst({ where: { id, tenantId } });
    if (!branchExists) {
      throw new NotFoundException('Branch not found');
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.latitude !== undefined) updateData.latitude = parseFloat(data.latitude);
    if (data.longitude !== undefined) updateData.longitude = parseFloat(data.longitude);
    if (data.civilDefenseLicenseNumber !== undefined) updateData.civilDefenseLicenseNumber = data.civilDefenseLicenseNumber;
    if (data.licenseIssueDate !== undefined) updateData.licenseIssueDate = new Date(data.licenseIssueDate);
    if (data.licenseExpiryDate !== undefined) updateData.licenseExpiryDate = new Date(data.licenseExpiryDate);
    if (data.primaryOfficerId !== undefined) updateData.primaryOfficerId = data.primaryOfficerId;
    if (data.backupOfficerId !== undefined) updateData.backupOfficerId = data.backupOfficerId;

    const updated = await this.prisma.branch.update({
      where: { id },
      data: updateData,
    });

    await this.audit.log({
      tenantId,
      userId,
      action: 'BRANCH_UPDATE',
      entity: 'Branch',
      entityId: id,
      details: `Updated branch: ${updated.name}`,
      ipAddress: ip,
      userAgent: ua,
    });

    return updated;
  }

  async remove(tenantId: string, id: string, userId: string, ip?: string, ua?: string) {
    const branchExists = await this.prisma.branch.findFirst({ where: { id, tenantId } });
    if (!branchExists) {
      throw new NotFoundException('Branch not found');
    }

    await this.prisma.branch.delete({ where: { id } });

    await this.audit.log({
      tenantId,
      userId,
      action: 'BRANCH_DELETE',
      entity: 'Branch',
      entityId: id,
      details: `Deleted branch: ${branchExists.name}`,
      ipAddress: ip,
      userAgent: ua,
    });

    return { message: 'Branch deleted successfully' };
  }
}
