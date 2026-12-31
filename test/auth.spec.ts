import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { verifyPassword } from '../src/modules/auth/accounts';
import { JwtService } from '@nestjs/jwt';
import { hash as bcryptHash } from 'bcryptjs';
import { randomBytes, randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import { seedAdmin } from '../src/modules/auth/seed-admin';

const origin = 'http://localhost:5173';
const headers = { Origin: origin, 'X-DocMind-CSRF': '1' };
const user = {
  id: randomUUID(),
  email: 'a.b+test@example.org',
  role: 'USER',
  status: 'ACTIVE',
  createdAt: new Date(),
};
const password = ' Aa1' + randomBytes(12).toString('hex') + ' ';
const credentials = { email: ' A.B+Test@Example.org ', password };
const registration = { ...credentials, confirmPassword: password };
const db = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    updateMany: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
};
let app: INestApplication;
let jwt: JwtService;
let hash: string;
const api = () => request(app.getHttpServer());
const cookie = (sub = user.id) => 'docmind_session=' + jwt.sign({ sub });
beforeAll(async () => {
  hash = await bcryptHash(password, 4);
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.APP_ORIGIN = origin;
  const m = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue(db)
    .compile();
  app = m.createNestApplication();
  app.setGlobalPrefix('api');
  await app.init();
  jwt = app.get(JwtService);
});
afterAll(async () => {
  await app?.close();
});
beforeEach(() => jest.resetAllMocks());
it.each(['user@example.c', 'user@example.123', 'a..b@example.org'])(
  'rejects invalid registration %s before writing',
  async (email) => {
    const r = await api()
      .post('/api/auth/register')
      .set(headers)
      .send({ ...registration, email })
      .expect(400);
    expect(r.body.error.details[0].field).toBe('email');
    expect(db.user.create).not.toHaveBeenCalled();
  },
);
it('rejects elevated fields, weak secrets and mismatches before persistence', async () => {
  for (const data of [
    { role: 'ADMIN' },
    { status: 'ACTIVE' },
    { confirmPassword: 'x' },
    { email: 'x' },
    { password: 'Aa12345', confirmPassword: 'Aa12345' },
  ]) {
    await api()
      .post('/api/auth/register')
      .set(headers)
      .send({ ...registration, ...data })
      .expect(400);
  }
  expect(db.user.create).not.toHaveBeenCalled();
});
it('requires an allowed origin and custom header even for logout', async () => {
  for (const h of [{ Origin: origin }, { ...headers, Origin: 'https://bad.invalid' }]) {
    await api().post('/api/auth/logout').set(h).expect(403);
  }
  await api()
    .post('/api/auth/logout')
    .set(headers)
    .expect(204)
    .expect('Set-Cookie', /docmind_session=;.*Path=\/api/);
});
it('normalizes email, hashes the unmodified password and handles duplicate writes', async () => {
  db.user.create.mockResolvedValueOnce(user).mockRejectedValueOnce({ code: 'P2002' });
  const send = () => api().post('/api/auth/register').set(headers).send(registration);
  const result = await send().expect(201);
  const data = db.user.create.mock.calls[0][0].data;
  expect(data).toMatchObject({ email: user.email, role: 'USER', status: 'ACTIVE' });
  expect(data.passwordHash).toMatch(/^\$2/);
  expect(result.headers['set-cookie']).toBeUndefined();
  expect(result.text).not.toContain(data.passwordHash);
  await send().expect(409);
});
it('issues a 24h HttpOnly session, never returns token or hash, rechecks lock', async () => {
  db.user.findUnique.mockResolvedValue({ ...user, passwordHash: hash });
  const login = () => api().post('/api/auth/login').set(headers);
  await login()
    .send({ ...credentials, password: password.trim() })
    .expect(401);
  const r = await login().send(credentials).expect(200);
  const value = r.headers['set-cookie'][0];
  expect(value).toMatch(/Max-Age=86400; Path=\/api;.*HttpOnly; SameSite=Lax/);
  const token = value.split(';')[0].split('=')[1];
  const claims = jwt.verify(token);
  expect(claims.exp - claims.iat).toBe(86400);
  expect(r.text).not.toContain(token);
  expect(r.text).not.toContain(hash);
  const me = () => api().get('/api/users/me').set('Cookie', value.split(';')[0]);
  db.user.findUnique.mockResolvedValue(user);
  await me().expect(200);
  db.user.findUnique.mockResolvedValue({ ...user, status: 'LOCKED', passwordHash: hash });
  expect((await me().expect(403)).body.error.code).toBe('ACCOUNT_LOCKED');
  await login().send(credentials).expect(403);
});
it('rejects missing, invalid and expired tokens', async () => {
  for (const value of ['', 'invalid', jwt.sign({ sub: user.id }, { expiresIn: -10 })]) {
    await api()
      .get('/api/users/me')
      .set('Cookie', 'docmind_session=' + value)
      .expect(401);
  }
  expect(db.user.findUnique).not.toHaveBeenCalled();
});
it('only admins can update USER records', async () => {
  const patch = () =>
    api()
      .patch('/api/admin/users/' + user.id + '/status')
      .set(headers)
      .set('Cookie', cookie())
      .send({ status: 'LOCKED' });
  db.user.findUnique.mockResolvedValue(user);
  await patch().expect(403);
  expect(db.user.updateMany).not.toHaveBeenCalled();
  db.user.findUnique.mockResolvedValue({ ...user, role: 'ADMIN' });
  db.user.updateMany.mockResolvedValueOnce({ count: 0 }).mockResolvedValueOnce({ count: 1 });
  await patch().expect(404);
  await patch().expect(204);
  expect(db.user.updateMany).toHaveBeenCalledWith({
    where: { id: user.id, role: 'USER' },
    data: { status: 'LOCKED' },
  });
});
it('rejects login if the account was locked during password verification', async () => {
  db.user.findUnique
    .mockResolvedValueOnce({ ...user, passwordHash: hash })
    .mockResolvedValueOnce({ ...user, status: 'LOCKED' });
  const r = await api().post('/api/auth/login').set(headers).send(credentials).expect(403);
  expect(r.headers['set-cookie']).toBeUndefined();
});
it('restricts list and count to filtered USER profiles', async () => {
  const list = () =>
    api()
      .get('/api/admin/users?email=Test&status=LOCKED&page=2&pageSize=5')
      .set('Cookie', cookie());
  db.user.findUnique.mockResolvedValueOnce(user).mockResolvedValue({ ...user, role: 'ADMIN' });
  await list().expect(403);
  expect(db.user.findMany).not.toHaveBeenCalled();
  db.user.findMany.mockResolvedValue([]);
  db.user.count.mockResolvedValue(5);
  await list()
    .expect(200)
    .expect({ data: [], meta: { page: 2, pageSize: 5, totalItems: 5, totalPages: 1 } });
  const where = {
    role: 'USER',
    status: 'LOCKED',
    email: { contains: 'Test', mode: 'insensitive' },
  };
  expect(db.user.count).toHaveBeenCalledWith({ where });
  expect(db.user.findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where,
      skip: 5,
      take: 5,
      select: { id: true, email: true, status: true, createdAt: true },
    }),
  );
});
it('documents the cookie, CSRF and response contract', () => {
  const spec = SwaggerModule.createDocument(app, new DocumentBuilder().build());
  expect(spec.paths['/api/auth/login'].post?.parameters).toEqual(
    expect.arrayContaining([expect.objectContaining({ name: 'X-DocMind-CSRF' })]),
  );
  expect(spec.paths['/api/users/me'].get?.security).toEqual([{ docmind_session: [] }]);
  expect(spec.paths['/api/admin/users/{id}/status'].patch?.responses['204']).toBeDefined();
  expect(spec.paths['/api/auth/logout'].post?.responses['204']).toBeDefined();
  expect(JSON.stringify(spec.components?.schemas)).not.toContain('passwordHash');
});
it('seeds an ACTIVE ADMIN and preserves password differences beyond 72 bytes', async () => {
  const long = password + 'a'.repeat(75);
  db.user.findUnique.mockResolvedValue(null);
  await seedAdmin(app.get(PrismaService), { ...credentials, password: long });
  const account = db.user.create.mock.calls[0][0].data;
  expect(account).toMatchObject({ role: 'ADMIN', email: user.email, status: 'ACTIVE' });
  expect(await verifyPassword(long, account.passwordHash)).toBe(true);
  expect(await verifyPassword(long + 'x', account.passwordHash)).toBe(false);
});
it('never upgrades a user or overwrites an administrator', async () => {
  const seed = () => seedAdmin(app.get(PrismaService), credentials);
  db.user.findUnique.mockResolvedValueOnce(user).mockResolvedValueOnce({ role: 'ADMIN' });
  await expect(seed()).rejects.toThrow();
  await seed();
  expect(db.user.create).not.toHaveBeenCalled();
});
