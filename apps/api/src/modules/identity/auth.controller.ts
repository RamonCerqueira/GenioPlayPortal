import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthenticatedRequestUser, CurrentUser, JwtAuthGuard } from './guards';

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  password!: string;
}

class ChangePasswordDto {
  @IsString()
  @MinLength(1)
  currentPassword!: string;

  @IsString()
  @MinLength(10)
  newPassword!: string;
}

class FirstAccessPasswordDto {
  @IsString()
  @MinLength(10)
  newPassword!: string;
}

function cookieBase() {
  const secure = String(process.env.COOKIE_SECURE || 'false').toLowerCase() === 'true';
  return {
    httpOnly: true,
    secure,
    sameSite: 'strict' as const,
    path: '/'
  };
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0]?.trim() || 'unknown';
  return req.ip || req.socket.remoteAddress || 'unknown';
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto.email, dto.password, {
      ip: getClientIp(req),
      userAgent: req.headers['user-agent']
    });
    res.cookie('gp_access', result.accessToken, { ...cookieBase(), maxAge: 15 * 60 * 1000 });
    res.cookie('gp_refresh', result.refreshToken, {
      ...cookieBase(),
      expires: result.refreshExpiresAt
    });
    return { user: result.user };
  }

  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const rawRefresh = req.cookies?.gp_refresh as string | undefined;
    const result = await this.auth.refresh(rawRefresh, {
      ip: getClientIp(req),
      userAgent: req.headers['user-agent']
    });
    res.cookie('gp_access', result.accessToken, { ...cookieBase(), maxAge: 15 * 60 * 1000 });
    res.cookie('gp_refresh', result.refreshToken, {
      ...cookieBase(),
      expires: result.refreshExpiresAt
    });
    return { user: result.user };
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const rawRefresh = req.cookies?.gp_refresh as string | undefined;
    await this.auth.logout(rawRefresh, undefined, getClientIp(req));
    res.clearCookie('gp_access', cookieBase());
    res.clearCookie('gp_refresh', cookieBase());
    return { ok: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: AuthenticatedRequestUser) {
    return { user: await this.auth.getProfile(user.id) };
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Body() dto: ChangePasswordDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const out = await this.auth.changePassword(
      user.id,
      dto.currentPassword,
      dto.newPassword,
      getClientIp(req)
    );
    res.clearCookie('gp_access', cookieBase());
    res.clearCookie('gp_refresh', cookieBase());
    return out;
  }

  @Post('first-access-password')
  @UseGuards(JwtAuthGuard)
  async firstAccessPassword(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Body() dto: FirstAccessPasswordDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.auth.completeFirstAccess(user.id, dto.newPassword, {
      ip: getClientIp(req),
      userAgent: req.headers['user-agent']
    });
    res.cookie('gp_access', result.accessToken, { ...cookieBase(), maxAge: 15 * 60 * 1000 });
    res.cookie('gp_refresh', result.refreshToken, {
      ...cookieBase(),
      expires: result.refreshExpiresAt
    });
    return { user: result.user };
  }
}
