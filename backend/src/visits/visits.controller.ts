import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, Req, Ip, Headers } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { VisitsService } from './visits.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../prisma-types';

@Controller('visits')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN)
  createVisit(
    @Req() req: any,
    @Body() body: any,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.visitsService.createVisit(req.user.tenantId, req.user.id, body, ip, ua);
  }

  @Get()
  findAllVisits(@Req() req: any) {
    return this.visitsService.findAllVisits(req.user.tenantId);
  }

  @Get('findings')
  getFindings(@Req() req: any) {
    return this.visitsService.getFindingsList(req.user.tenantId);
  }

  @Get('documents')
  getDocuments(@Req() req: any) {
    return this.visitsService.findAllDocuments(req.user.tenantId);
  }

  @Get(':id')
  findOneVisit(@Req() req: any, @Param('id') id: string) {
    return this.visitsService.findOneVisit(req.user.tenantId, id);
  }

  @Put(':id')
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN)
  updateVisit(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: any,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.visitsService.updateVisit(req.user.tenantId, id, req.user.id, body, ip, ua);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN)
  removeVisit(
    @Req() req: any,
    @Param('id') id: string,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.visitsService.removeVisit(req.user.tenantId, id, req.user.id, ip, ua);
  }

  @Post('findings')
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN, Role.COMPLIANCE_OFFICER)
  createFinding(
    @Req() req: any,
    @Body() body: any,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.visitsService.createFinding(req.user.tenantId, req.user.id, body, ip, ua);
  }

  @Put('findings/:id/status')
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN, Role.COMPLIANCE_OFFICER)
  updateFindingStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: any,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.visitsService.updateFindingStatus(req.user.tenantId, id, req.user.id, body, ip, ua);
  }

  @Post('documents')
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN, Role.COMPLIANCE_OFFICER)
  uploadDocument(
    @Req() req: any,
    @Body() body: any,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.visitsService.uploadDocument(req.user.tenantId, req.user.id, body, ip, ua);
  }

  @Post('check-alerts')
  checkAlerts(@Req() req: any) {
    return this.visitsService.checkUpcomingVisitsAndAlert(req.user.tenantId);
  }

  @Post('check-docs')
  checkDocs(@Req() req: any) {
    return this.visitsService.checkDocumentExpirations(req.user.tenantId);
  }
}
