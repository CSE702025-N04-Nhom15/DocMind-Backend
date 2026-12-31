import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { ApiCookieAuth, ApiHeader, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { ServerResponse } from 'node:http';
import { AuthService } from './auth.service';
import { Access, SESSION, SessionRequest } from './session.guard';
import { LoginDto, RegisterDto } from './dto/credentials.dto';
import { ProfileResponse, ApiFailure } from './dto/responses.dto';

function setSession(res: ServerResponse, token: string) {
  const secure =
    process.env.NODE_ENV === 'production' || process.env.APP_ORIGIN?.startsWith('https://');
  res.setHeader(
    'Set-Cookie',
    SESSION +
      '=' +
      token +
      '; Max-Age=' +
      (token ? 86400 : 0) +
      '; Path=/api; HttpOnly; SameSite=Lax' +
      (secure ? '; Secure' : ''),
  );
}
@ApiTags('Auth')
@ApiHeader({ name: 'X-DocMind-CSRF', required: true, example: '1' })
@ApiFailure(400, 'VALIDATION_ERROR')
@ApiFailure(403, 'CSRF_INVALID hoặc ACCOUNT_LOCKED')
@Controller('auth')
@Access('PUBLIC')
export class AuthController {
  constructor(private auth: AuthService) {}
  @Post('register')
  @ApiFailure(409, 'AUTH_EMAIL_ALREADY_EXISTS')
  @ApiResponse({ status: 201, type: ProfileResponse })
  async register(@Body() body: RegisterDto) {
    return { data: await this.auth.register(body) };
  }
  @Post('login')
  @HttpCode(200)
  @ApiFailure(401, 'AUTH_INVALID_CREDENTIALS')
  @ApiResponse({
    status: 200,
    type: ProfileResponse,
    description: 'Cấp cookie docmind_session HttpOnly trong 24 giờ.',
  })
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: ServerResponse) {
    const { token, data } = await this.auth.login(body);
    setSession(res, token);
    return { data };
  }
  @Post('logout')
  @HttpCode(204)
  @ApiResponse({ status: 204, description: 'Xóa cookie phiên.' })
  logout(@Res({ passthrough: true }) res: ServerResponse) {
    setSession(res, '');
  }
}
@ApiTags('Users')
@ApiCookieAuth(SESSION)
@Controller('users')
export class UsersController {
  @Get('me')
  @ApiResponse({ status: 200, type: ProfileResponse })
  @ApiFailure(401, 'AUTH_TOKEN_INVALID hoặc AUTH_TOKEN_EXPIRED')
  @ApiFailure(403, 'ACCOUNT_LOCKED')
  @Access('SIGNED_IN')
  me(@Req() req: SessionRequest) {
    return { data: req.user };
  }
}
