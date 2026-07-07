import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { BranchesModule } from './branches/branches.module';
import { VisitsModule } from './visits/visits.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuditModule } from './audit/audit.module';

@Module({
  imports: [
    AuthModule,
    BranchesModule,
    VisitsModule,
    NotificationsModule,
    AuditModule,
  ],
})
export class AppModule {}
