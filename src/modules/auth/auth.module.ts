import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../../database/prisma.service';
import { AdminController } from '../admin/admin.controller';
import { AdminService } from '../admin/admin.service';
import { AuthController, UsersController } from './auth.controller';
import { AuthService } from './auth.service';
import { SessionGuard } from './session.guard';
import { ApiErrorFilter } from './errors';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret || Buffer.byteLength(secret.trim()) < 32)
          throw new Error('JWT_SECRET phải có ít nhất 32 byte.');
        const origin = process.env.APP_ORIGIN;
        if (
          !origin ||
          !/^https?:\/\//.test(origin) ||
          new URL(origin).origin !== origin ||
          (process.env.NODE_ENV === 'production' && !origin.startsWith('https://'))
        )
          throw new Error('APP_ORIGIN không hợp lệ.');
        return { secret, signOptions: { expiresIn: 86400, algorithm: 'HS256' } };
      },
    }),
  ],
  controllers: [AuthController, UsersController, AdminController],
  providers: [
    PrismaService,
    AuthService,
    AdminService,
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_FILTER, useClass: ApiErrorFilter },
  ],
})
export class AuthModule {}
