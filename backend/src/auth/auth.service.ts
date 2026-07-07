import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { AuditService } from '../audit/audit.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private auditService: AuditService,
  ) {}

  async validateUser(email: string, pass: string, ipAddress?: string, userAgent?: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      throw new UnauthorizedException(`Account is locked until ${user.lockedUntil.toISOString()}`);
    }

    const isMatch = await bcrypt.compare(pass, user.passwordHash);

    if (!isMatch) {
      // Increment failed attempts
      const newFailedAttempts = user.failedLoginAttempts + 1;
      let lockedUntil: Date | null = null;

      if (newFailedAttempts >= 5) {
        lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: newFailedAttempts,
          lockedUntil,
        },
      });

      await this.auditService.log({
        tenantId: user.tenantId,
        userId: user.id,
        action: 'LOGIN_FAILED',
        entity: 'User',
        entityId: user.id,
        details: `Failed login attempt. Count: ${newFailedAttempts}`,
        ipAddress,
        userAgent,
      });

      if (newFailedAttempts >= 5) {
        throw new UnauthorizedException('Account locked due to too many failed attempts (15 minutes).');
      }

      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset failed login attempts on success
    if (user.failedLoginAttempts > 0 || user.lockedUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
    }

    return user;
  }

  async login(user: any, ipAddress?: string, userAgent?: string) {
    const payload = { email: user.email, sub: user.id, role: user.role, tenantId: user.tenantId };
    
    // Generate Mock 2FA OTP Code (Simple 6-digit numeric OTP)
    // For demo purposes, we will return this OTP code in the response
    const mockOtp = Math.floor(100000 + Math.random() * 900000).toString();

    await this.auditService.log({
      tenantId: user.tenantId,
      userId: user.id,
      action: 'LOGIN_INITIATED',
      entity: 'User',
      entityId: user.id,
      details: `2FA OTP Generated: ${mockOtp}`,
      ipAddress,
      userAgent,
    });

    return {
      requires2FA: true,
      email: user.email,
      otpToken: this.jwtService.sign({ sub: user.id, otp: mockOtp }, { expiresIn: '5m' }),
      mockOtp, // For quick sandbox testing
    };
  }

  async verify2FA(otpToken: string, code: string, ipAddress?: string, userAgent?: string) {
    try {
      const payload = this.jwtService.verify(otpToken);
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (payload.otp !== code) {
        throw new UnauthorizedException('Invalid OTP code');
      }

      const accessPayload = { email: user.email, sub: user.id, role: user.role, tenantId: user.tenantId };
      
      const accessToken = this.jwtService.sign(accessPayload, {
        secret: process.env.JWT_SECRET || 'super-secret-nudhur-jwt-key',
        expiresIn: '15m',
      });

      const refreshToken = this.jwtService.sign({ sub: user.id }, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-secret-nudhur-refresh-key',
        expiresIn: '7d',
      });

      await this.auditService.log({
        tenantId: user.tenantId,
        userId: user.id,
        action: 'LOGIN_SUCCESS',
        entity: 'User',
        entityId: user.id,
        details: 'Successful login verification with 2FA OTP',
        ipAddress,
        userAgent,
      });

      return {
        access_token: accessToken,
        refresh_token: refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          tenantId: user.tenantId,
        },
      };
    } catch (e) {
      throw new UnauthorizedException('OTP verification failed or expired');
    }
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-secret-nudhur-refresh-key',
      });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedException();
      }

      const accessPayload = { email: user.email, sub: user.id, role: user.role, tenantId: user.tenantId };
      const newAccessToken = this.jwtService.sign(accessPayload, {
        secret: process.env.JWT_SECRET || 'super-secret-nudhur-jwt-key',
        expiresIn: '15m',
      });

      return {
        access_token: newAccessToken,
      };
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
