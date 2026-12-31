import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'node:crypto';
import { hash } from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';
import { createAccount, isDuplicate, profile, verifyPassword } from './accounts';
import { credentials } from './dto/credentials.dto';
import { fail } from './errors';

export function active(status: string) {
  if (status !== 'ACTIVE')
    fail(403, 'ACCOUNT_LOCKED', 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.');
}
@Injectable()
export class AuthService {
  private dummy?: Promise<string>;
  constructor(
    private db: PrismaService,
    private jwt: JwtService,
  ) {}
  async register(body: unknown) {
    const data = credentials(body, true);
    try {
      return await createAccount(this.db, data, 'USER');
    } catch (e) {
      if (isDuplicate(e)) fail(409, 'AUTH_EMAIL_ALREADY_EXISTS', 'Email đã được đăng ký.');
      throw e;
    }
  }
  async login(body: unknown) {
    const { email, password } = credentials(body);
    const user = await this.db.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    const stored =
      user?.passwordHash ?? (await (this.dummy ??= hash(randomBytes(32).toString('hex'), 12)));
    if (!(await verifyPassword(password, stored)) || !user)
      fail(401, 'AUTH_INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
    // The administrator may have locked the account while BCrypt was running.
    const current = await this.db.user.findUnique({ where: { id: user.id }, select: profile });
    if (!current) fail(401, 'AUTH_INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
    active(current.status);
    const { id, role, status, createdAt } = current;
    return {
      token: this.jwt.sign({ sub: id }),
      data: { id, role, status, createdAt, email: current.email },
    };
  }
}
