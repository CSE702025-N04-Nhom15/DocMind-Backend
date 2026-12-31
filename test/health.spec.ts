import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { randomBytes } from 'node:crypto';
beforeAll(() => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.APP_ORIGIN = 'http://localhost:5173';
});

afterEach(() => {
  jest.restoreAllMocks();
});

it.each(['ok', 'invalid', 'timeout', 'offline'])('reports AI status for %s', async (scenario) => {
  const mock = jest.spyOn(global, 'fetch');
  if (scenario === 'offline' || scenario === 'timeout') mock.mockRejectedValue(new Error(scenario));
  else mock.mockResolvedValue(Response.json({ status: scenario }));
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = module.createNestApplication();
  app.setGlobalPrefix('api');
  await app.init();
  try {
    await request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ api: 'ok', ai: scenario === 'ok' ? 'ok' : 'unavailable' });
  } finally {
    await app.close();
  }
});
