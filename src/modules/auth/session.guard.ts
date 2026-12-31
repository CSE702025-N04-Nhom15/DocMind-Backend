import { CanActivate, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Role, User } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { profile } from './accounts';
import { active } from './auth.service';
import { fail } from './errors';

export const SESSION = 'docmind_session';
export const Access = (role: Role | 'PUBLIC' | 'SIGNED_IN') => SetMetadata('access', role);
export type SessionRequest = IncomingMessage & { user: Omit<User, 'passwordHash' | 'updatedAt'> };
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
    private db: PrismaService,
  ) {}
  async canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const req = http.getRequest<SessionRequest>();
    const res = http.getResponse<ServerResponse>();
    res.setHeader('Cache-Control', 'no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method ?? '')) {
      if (
        !process.env.APP_ORIGIN ||
        req.headers.origin !== process.env.APP_ORIGIN ||
        req.headers['x-docmind-csrf'] !== '1'
      )
        fail(403, 'CSRF_INVALID', 'Yêu cầu không hợp lệ.');
    }
    const access = this.reflector.getAllAndOverride<Role | 'PUBLIC' | 'SIGNED_IN'>('access', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (access === 'PUBLIC') return true;
    const token = req.headers.cookie
      ?.split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(SESSION + '='))
      ?.slice(SESSION.length + 1);
    if (!token) fail(401, 'AUTH_TOKEN_INVALID', 'Vui lòng đăng nhập.');
    let payload: { sub?: unknown; exp?: unknown };
    try {
      payload = this.jwt.verify(token, { algorithms: ['HS256'] });
    } catch (e) {
      if (e instanceof Error && e.name === 'TokenExpiredError')
        fail(401, 'AUTH_TOKEN_EXPIRED', 'Phiên đăng nhập đã hết hạn.');
      fail(401, 'AUTH_TOKEN_INVALID', 'Vui lòng đăng nhập.');
    }
    if (typeof payload.sub !== 'string' || !payload.sub || typeof payload.exp !== 'number')
      fail(401, 'AUTH_TOKEN_INVALID', 'Vui lòng đăng nhập.');
    const user = await this.db.user.findUnique({ where: { id: payload.sub }, select: profile });
    if (!user) fail(401, 'AUTH_TOKEN_INVALID', 'Vui lòng đăng nhập.');
    active(user.status);
    if (access !== user.role && access !== 'SIGNED_IN')
      fail(403, 'AUTH_FORBIDDEN', 'Bạn không có quyền truy cập.');
    req.user = user;
    return true;
  }
}
