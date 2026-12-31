import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiHeader, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Access, SESSION } from '../auth/session.guard';
import { AdminService } from './admin.service';
import { ApiNoContentResponse, ApiOkResponse } from '@nestjs/swagger';
import { ApiFailure, UserListResponse } from '../auth/dto/responses.dto';
@ApiTags('Admin')
@ApiFailure(400, 'VALIDATION_ERROR')
@ApiFailure(401, 'AUTH_TOKEN_INVALID hoặc AUTH_TOKEN_EXPIRED')
@ApiFailure(403, 'AUTH_FORBIDDEN, CSRF_INVALID hoặc ACCOUNT_LOCKED')
@ApiCookieAuth(SESSION)
@Controller('admin/users')
@Access('ADMIN')
export class AdminController {
  constructor(private admin: AdminService) {}
  @Get()
  @ApiOkResponse({ type: UserListResponse })
  @ApiQuery({ name: 'email', required: false })
  @ApiQuery({ name: 'status', required: false, enum: ['ACTIVE', 'LOCKED'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  list(@Query() query: unknown) {
    return this.admin.list(query);
  }
  @Patch(':id/status')
  @ApiFailure(404, 'USER_NOT_FOUND')
  @ApiHeader({ name: 'X-DocMind-CSRF', required: true, example: '1' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['status'],
      additionalProperties: false,
      properties: { status: { type: 'string', enum: ['ACTIVE', 'LOCKED'] } },
    },
  })
  @HttpCode(204)
  @ApiNoContentResponse()
  changeStatus(@Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    return this.admin.changeStatus(id, body);
  }
}
