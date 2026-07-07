import { Controller, Post, Body, Req, Ip, Headers, BadRequestException, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '../prisma-types';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private prisma: PrismaService,
  ) {}

  @Post('register')
  async register(@Body() body: any) {
    const { email, password, firstName, lastName, tenantName, role } = body;
    if (!email || !password || !firstName || !lastName) {
      throw new BadRequestException('Missing required fields');
    }

    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    // Create a new Tenant or link to existing (multi-tenancy)
    let tenant;
    if (tenantName) {
      tenant = await this.prisma.tenant.create({ data: { name: tenantName } });
    } else {
      // Create default fallback tenant
      tenant = await this.prisma.tenant.create({ data: { name: `${firstName}'s Consulting Office` } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRole = (role as Role) || Role.SUPER_ADMIN;

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        role: userRole,
        tenantId: tenant.id,
      },
    });

    return {
      message: 'Registration successful',
      userId: user.id,
      tenantId: tenant.id,
    };
  }

  @Post('login')
  async login(
    @Body() body: any,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    const { email, password } = body;
    if (!email || !password) {
      throw new BadRequestException('Missing email or password');
    }

    const user = await this.authService.validateUser(email, password, ipAddress, userAgent);
    return this.authService.login(user, ipAddress, userAgent);
  }

  @Post('verify-2fa')
  async verify2FA(
    @Body() body: any,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    const { otpToken, code } = body;
    if (!otpToken || !code) {
      throw new BadRequestException('Missing OTP token or code');
    }
    return this.authService.verify2FA(otpToken, code, ipAddress, userAgent);
  }

  @Post('refresh')
  async refresh(@Body() body: any) {
    const { refreshToken } = body;
    if (!refreshToken) {
      throw new BadRequestException('Missing refresh token');
    }
    return this.authService.refresh(refreshToken);
  }

  @Get('users')
  async getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
      }
    });
  }
}
