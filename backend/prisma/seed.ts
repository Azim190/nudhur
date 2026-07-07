import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding SQLite database with Mumtaz Pro default configurations...');

  // 1. Create Tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Mumtaz Pro Consulting',
      subscriptionStatus: 'ACTIVE',
    },
  });
  console.log(`Tenant created: ${tenant.name} (${tenant.id})`);

  // 2. Create Users (with hashed passwords)
  const superAdminHash = await bcrypt.hash('admin123', 10);
  const branchAdminHash = await bcrypt.hash('branch123', 10);
  const officerHash = await bcrypt.hash('officer123', 10);
  const viewerHash = await bcrypt.hash('viewer123', 10);

  const superAdmin = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'admin@mumtazpro.com',
      passwordHash: superAdminHash,
      firstName: 'Fahad',
      lastName: 'Al-Mansour',
      role: 'SUPER_ADMIN',
      preferredNotifications: 'EMAIL,PUSH',
    },
  });

  const branchAdmin = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'branchadmin@mumtazpro.com',
      passwordHash: branchAdminHash,
      firstName: 'Yousef',
      lastName: 'Al-Harbi',
      role: 'BRANCH_ADMIN',
      preferredNotifications: 'EMAIL,SMS',
    },
  });

  const complianceOfficer = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'officer@mumtazpro.com',
      passwordHash: officerHash,
      firstName: 'Tariq',
      lastName: 'Al-Otaibi',
      role: 'COMPLIANCE_OFFICER',
      preferredNotifications: 'SMS,PUSH',
    },
  });

  const viewer = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'viewer@mumtazpro.com',
      passwordHash: viewerHash,
      firstName: 'Sara',
      lastName: 'Al-Subaie',
      role: 'VIEWER',
      preferredNotifications: 'EMAIL',
    },
  });

  console.log('Users seeded:');
  console.log(`- Super Admin: admin@mumtazpro.com (pwd: admin123)`);
  console.log(`- Branch Admin: branchadmin@mumtazpro.com (pwd: branch123)`);
  console.log(`- Compliance Officer: officer@mumtazpro.com (pwd: officer123)`);
  console.log(`- Viewer: viewer@mumtazpro.com (pwd: viewer123)`);

  // 3. Create Branches
  const RiyadhBranch = await prisma.branch.create({
    data: {
      tenantId: tenant.id,
      name: 'Riyadh HQ Branch',
      address: 'King Fahd Road, Olaya District, Riyadh',
      latitude: 24.7136,
      longitude: 46.6753,
      civilDefenseLicenseNumber: 'CD-RIY-99218',
      licenseIssueDate: new Date('2025-01-01'),
      licenseExpiryDate: new Date('2026-12-31'), // Expiring soon
      primaryOfficerId: branchAdmin.id,
      backupOfficerId: complianceOfficer.id,
    },
  });

  const JeddahBranch = await prisma.branch.create({
    data: {
      tenantId: tenant.id,
      name: 'Jeddah Branch Office',
      address: 'Tahlia Street, Jeddah',
      latitude: 21.5433,
      longitude: 39.1728,
      civilDefenseLicenseNumber: 'CD-JED-33214',
      licenseIssueDate: new Date('2024-06-15'),
      licenseExpiryDate: new Date('2026-08-30'), // Expiring very soon!
      primaryOfficerId: complianceOfficer.id,
      backupOfficerId: branchAdmin.id,
    },
  });

  console.log('Branches seeded.');

  // 4. Create Documents
  await prisma.document.create({
    data: {
      tenantId: tenant.id,
      branchId: RiyadhBranch.id,
      title: 'Civil Defense General Safety License - Riyadh HQ',
      type: 'CD_LICENSE',
      fileUrl: 'https://nudhur-storage.s3.amazonaws.com/docs/cd-license-riyadh.pdf',
      expiryDate: new Date('2026-12-31'),
      status: 'VALID',
      uploadedById: superAdmin.id,
    },
  });

  await prisma.document.create({
    data: {
      tenantId: tenant.id,
      branchId: JeddahBranch.id,
      title: 'Fire Safety Certificate - Jeddah Office',
      type: 'FIRE_SYSTEM_CERT',
      fileUrl: 'https://nudhur-storage.s3.amazonaws.com/docs/fire-safety-jeddah.pdf',
      expiryDate: new Date('2026-08-30'),
      status: 'EXPIRING',
      uploadedById: complianceOfficer.id,
    },
  });

  console.log('Compliance documents seeded.');

  // 5. Create Visits
  const visit1 = await prisma.visit.create({
    data: {
      tenantId: tenant.id,
      branchId: RiyadhBranch.id,
      type: 'ROUTINE',
      scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // in 5 days
      status: 'SCHEDULED',
      notes: 'Standard annual Civil Defense audit. Reviewing exit plans and structural fire protection.',
    },
  });

  const visit2 = await prisma.visit.create({
    data: {
      tenantId: tenant.id,
      branchId: JeddahBranch.id,
      type: 'LICENSE_RENEWAL',
      scheduledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      status: 'COMPLETED',
      notes: 'Urgent check for license renewal. High density survey completed.',
    },
  });

  console.log('Inspection visits seeded.');

  // 6. Create Findings
  const finding1 = await prisma.finding.create({
    data: {
      tenantId: tenant.id,
      visitId: visit2.id,
      description: 'Emergency exit blocked by excess engineering blueprint rolls in archive room.',
      severity: 'CRITICAL',
      status: 'OPEN',
      ownerId: complianceOfficer.id,
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days deadline
    },
  });

  await prisma.findingPhoto.create({
    data: {
      findingId: finding1.id,
      photoUrl: 'https://nudhur-storage.s3.amazonaws.com/photos/blocked-exit-jeddah.jpg',
    },
  });

  await prisma.finding.create({
    data: {
      tenantId: tenant.id,
      visitId: visit2.id,
      description: 'Secondary fire extinguisher pressure gauge showing slightly below green threshold.',
      severity: 'MEDIUM',
      status: 'IN_PROGRESS',
      ownerId: branchAdmin.id,
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('Corrective findings seeded.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
