import { ApiProperty } from '@nestjs/swagger';
import { invalid } from '../errors';
export class LoginDto {
  @ApiProperty({ format: 'email' }) email!: string;
  @ApiProperty({ format: 'password' }) password!: string;
}
export class RegisterDto extends LoginDto {
  @ApiProperty({ format: 'password' }) confirmPassword!: string;
}
export function fields(value: unknown, allowed: string[]): Record<string, unknown> {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).some((key) => !allowed.includes(key))
  )
    invalid();
  return value as Record<string, unknown>;
}
export function normalizeEmail(raw: string) {
  return raw.trim().toLowerCase();
}
export function credentials(value: unknown, register = false): LoginDto {
  const data = fields(
    value,
    register ? ['email', 'password', 'confirmPassword'] : ['email', 'password'],
  );
  const { password } = data;
  if (typeof data.email !== 'string') invalid('email', 'Vui lòng nhập email.');
  if (typeof password !== 'string' || !password) invalid('password', 'Vui lòng nhập mật khẩu.');
  const email = normalizeEmail(data.email);
  const [local, domain, ...extra] = email.split('@');
  if (
    email.length > 254 ||
    !local ||
    local.length > 64 ||
    extra.length ||
    !domain?.includes('.') ||
    (register && !/^[a-z]{2,}$/.test(domain.split('.').at(-1) ?? '')) ||
    local.split('.').some((part) => !/^[a-z0-9!#$%&'*+/=?^_{}|~-]+$/.test(part)) ||
    domain.split('.').some((part) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))
  )
    invalid('email', 'Email không đúng định dạng.');
  if (register && password !== data.confirmPassword)
    invalid('confirmPassword', 'Mật khẩu không khớp.');
  if (
    register &&
    (Array.from(password).length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password))
  )
    invalid('password', 'Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.');
  return { email, password };
}
