import { Controller, Get, Module } from '@nestjs/common';
import { AiClient } from './integrations/ai/ai.client';

@Controller('health')
class HealthController {
  constructor(private readonly ai: AiClient) {}

  @Get()
  async health() {
    return { api: 'ok', ai: await this.ai.status() };
  }
}

@Module({ controllers: [HealthController], providers: [AiClient] })
export class AppModule {}
