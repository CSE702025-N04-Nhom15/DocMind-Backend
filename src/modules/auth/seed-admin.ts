import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { credentials } from './dto/credentials.dto';
import { createAccount, isDuplicate } from './accounts';

export async function seedAdmin(db: PrismaClient, input: { email?: string; password?: string }) {
  const data = credentials({ ...input, confirmPassword: input.password }, true);
  const find = () => db.user.findUnique({ where: { email: data.email }, select: { role: true } });
  const existing = await find();
  if (existing?.role === 'ADMIN') return;
  if (existing) throw new Error('Email đã thuộc tài khoản USER.');
  try {
    await createAccount(db, data, 'ADMIN');
  } catch (error) {
    if (!isDuplicate(error) || (await find())?.role !== 'ADMIN') throw error;
  }
}
if (require.main === module) {
  const db = new PrismaClient();
  void seedAdmin(db, { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })
    .finally(() => db.$disconnect())
    .catch(() => {
      process.stderr.write('Không thể tạo ADMIN. Kiểm tra cấu hình, kết nối và email trùng.\n');
      process.exitCode = 1;
    });
}
