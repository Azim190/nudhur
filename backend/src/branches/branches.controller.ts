import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, Req, Ip, Headers } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BranchesService } from './branches.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../prisma-types';

@Controller('branches')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN)
  create(
    @Req() req: any,
    @Body() body: any,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.branchesService.create(req.user.tenantId, req.user.id, body, ip, ua);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.branchesService.findAll(req.user.tenantId);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    return this.branchesService.findOne(req.user.tenantId, id);
  }

  @Put(':id')
  @Roles(Role.SUPER_ADMIN, Role.BRANCH_ADMIN)
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: any,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.branchesService.update(req.user.tenantId, id, req.user.id, body, ip, ua);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN)
  remove(
    @Req() req: any,
    @Param('id') id: string,
    @Ip() ip: string,
    @Headers('user-agent') ua: string,
  ) {
    return this.branchesService.remove(req.user.tenantId, id, req.user.id, ip, ua);
  }
}
