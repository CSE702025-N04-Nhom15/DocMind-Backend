import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { invalid, fail } from '../auth/errors';
import { fields } from '../auth/dto/credentials.dto';

function positive(value: unknown, fallback: number) {
  if (value === undefined) return fallback;
  if (
    typeof value !== 'string' ||
    !/^[1-9]\d*$/.test(value) ||
    !Number.isSafeInteger(Number(value))
  )
    invalid();
  return Number(value);
}
function accountStatus(value: unknown) {
  if (value !== 'ACTIVE' && value !== 'LOCKED') invalid();
  return value;
}
@Injectable()
export class AdminService {
  constructor(private db: PrismaService) {}
  async list(query: unknown) {
    const q = fields(query, ['email', 'page', 'pageSize', 'status']);
    const page = positive(q.page, 1);
    const pageSize = positive(q.pageSize, 10);
    const skip = (page - 1) * pageSize;
    if (pageSize > 50 || skip > 2147483647) invalid();
    const where: Prisma.UserWhereInput = { role: 'USER' };
    if (q.status !== undefined) where.status = accountStatus(q.status);
    if (q.email !== undefined) {
      if (typeof q.email !== 'string' || q.email.length > 254) invalid();
      where.email = { contains: q.email.trim().replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' };
    }
    const [data, totalItems] = await Promise.all([
      this.db.user.findMany({
        where,
        select: { id: true, email: true, status: true, createdAt: true },
        skip,
        take: pageSize,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      }),
      this.db.user.count({ where }),
    ]);
    return {
      data,
      meta: { page, pageSize, totalItems, totalPages: Math.ceil(totalItems / pageSize) },
    };
  }
  async changeStatus(id: string, body: unknown) {
    const status = accountStatus(fields(body, ['status']).status);
    const result = await this.db.user.updateMany({ where: { id, role: 'USER' }, data: { status } });
    if (!result.count) fail(404, 'USER_NOT_FOUND', 'Không tìm thấy người dùng.');
  }
}
