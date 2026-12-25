import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import type { Request } from 'express';
import { AuthenticatedRequestUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../identity/guards';
import { NotificationsService } from './notifications.service';

class ErrorAlertDto {
  @IsString()
  @MinLength(1)
  appName!: string;

  @IsString()
  @MinLength(1)
  snippet!: string;
}

function getIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0]?.trim() || 'unknown';
  return req.ip || req.socket.remoteAddress || 'unknown';
}

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get('status')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  status() {
    return this.notifications.getStatus();
  }

  @Post('test')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  test(@CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.notifications.sendTest({ id: user.id, email: user.email }, getIp(req));
  }

  @Post('digest')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER', 'FINANCE_ADMIN')
  digest(@CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.notifications.sendDigest({ id: user.id, email: user.email }, getIp(req));
  }

  @Post('alert-error')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  alertError(
    @Body() dto: ErrorAlertDto,
    @CurrentUser() user: AuthenticatedRequestUser,
    @Req() req: Request
  ) {
    return this.notifications.sendErrorAlert(
      dto.appName,
      dto.snippet,
      { id: user.id, email: user.email },
      getIp(req)
    );
  }
}
