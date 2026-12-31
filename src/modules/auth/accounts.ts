import { PrismaClient, Role } from '@prisma/client';
import { compare, hash, truncates } from 'bcryptjs';
import { createHash } from 'node:crypto';
import { LoginDto } from './dto/credentials.dto';

export const profile = {
  id: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
} as const;
// BCrypt consumes only 72 bytes. Tag long inputs so a raw digest cannot be used as a password.
const longPrefix = 'sha384:';
function digest(password: string) {
  return createHash('sha384').update(password).digest('base64');
}
export function verifyPassword(password: string, stored: string) {
  if (stored.startsWith(longPrefix))
    return compare(digest(password), stored.slice(longPrefix.length));
  return !truncates(password) && compare(password, stored);
}
export async function createAccount(db: PrismaClient, { email, password }: LoginDto, role: Role) {
  const passwordHash = truncates(password)
    ? longPrefix + (await hash(digest(password), 12))
    : await hash(password, 12);
  return db.user.create({ data: { email, passwordHash, role, status: 'ACTIVE' }, select: profile });
}
export function isDuplicate(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
