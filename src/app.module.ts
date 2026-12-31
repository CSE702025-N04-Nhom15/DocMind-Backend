import { Controller, Get, Module } from '@nestjs/common';
import { AiClient } from './integrations/ai/ai.client';
import { AuthModule } from './modules/auth/auth.module';
import { Access } from './modules/auth/session.guard';

@Controller('health')
@Access('PUBLIC')
class HealthController {
  constructor(private readonly ai: AiClient) {}

  @Get()
  async health() {
    return { api: 'ok', ai: await this.ai.status() };
  }
}

@Module({ imports: [AuthModule], controllers: [HealthController], providers: [AiClient] })
export class AppModule {}
