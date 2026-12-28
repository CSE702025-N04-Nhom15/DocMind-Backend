import { Injectable } from '@nestjs/common';

@Injectable()
export class AiClient {
  async status(): Promise<'ok' | 'unavailable'> {
    try {
      const url = new URL('/health', process.env.AI_URL ?? 'http://127.0.0.1:8000');
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok && (await res.json()).status === 'ok') return 'ok';
    } catch {
      // The API remains available when the internal service is down.
    }
    return 'unavailable';
  }
}
