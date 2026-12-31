import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import type { ServerResponse } from 'node:http';

export function fail(status: number, code: string, message: string): never {
  throw new HttpException({ error: { code, message } }, status);
}
export function invalid(field?: string, message = 'Dữ liệu không hợp lệ.'): never {
  if (field)
    throw new HttpException(
      { error: { code: 'VALIDATION_ERROR', message, details: [{ field, message }] } },
      400,
    );
  fail(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.');
}
@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<ServerResponse>();
    if (res.headersSent) return;
    const status = error instanceof HttpException ? error.getStatus() : 500;
    const body = error instanceof HttpException ? error.getResponse() : null;
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify(
        body && typeof body === 'object' && 'error' in body && typeof body.error === 'object'
          ? body
          : {
              error:
                status >= 500
                  ? { code: 'INTERNAL_ERROR', message: 'Lỗi hệ thống.' }
                  : {
                      code: status === 404 ? 'NOT_FOUND' : 'VALIDATION_ERROR',
                      message: 'Yêu cầu không hợp lệ.',
                    },
            },
      ),
    );
  }
}
