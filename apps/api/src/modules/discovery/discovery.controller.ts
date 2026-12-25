import { Body, Controller, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';
import type { Request } from 'express';
import { AuthenticatedRequestUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../identity/guards';
import { DiscoveryService } from './discovery.service';

class UpdateDiscoverySettingsDto {
  @IsOptional()
  @IsBoolean()
  autoPublishDiscovered?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ignoredDomains?: string[];
}

function getIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0]?.trim() || 'unknown';
  return req.ip || req.socket.remoteAddress || 'unknown';
}

@ApiTags('discovery')
@Controller('discovery')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DiscoveryController {
  constructor(private readonly discovery: DiscoveryService) {}

  @Get('telemetry')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER', 'AUDITOR')
  async telemetry() {
    return this.discovery.getTelemetry();
  }

  @Get('settings')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async getSettings() {
    return this.discovery.getSettings();
  }

  @Put('settings')
  @Roles('SUPER_ADMIN')
  async updateSettings(
    @Body() dto: UpdateDiscoverySettingsDto,
    @CurrentUser() user: AuthenticatedRequestUser,
    @Req() req: Request
  ) {
    return this.discovery.updateSettings(dto, { id: user.id, email: user.email }, getIp(req));
  }

  @Post('scan')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async scan(@CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.discovery.scanVps({ id: user.id, email: user.email }, getIp(req));
  }

  @Get('logs/summary')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async logsSummary() {
    return this.discovery.getPm2LogsSummary();
  }

  @Get('logs/unified/summary')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async unifiedLogsSummary() {
    return this.discovery.getUnifiedLogsSummary();
  }

  @Get('logs/unified/read')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async readUnifiedLog(
    @Query('sourceType') sourceType: 'PM2' | 'SYSTEMD' | 'DOCKER' | 'JAVA' | 'NGINX',
    @Query('id') id: string,
    @Query('stream') stream?: 'err' | 'out' | 'both',
    @Query('lines') lines?: string
  ) {
    return this.discovery.readUnifiedLog(sourceType, id, stream || 'both', lines ? Number(lines) : 150);
  }

  @Get('logs/:app')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async appLogs(
    @Param('app') app: string,
    @Query('stream') stream?: 'err' | 'out' | 'both',
    @Query('lines') lines?: string
  ) {
    return this.discovery.getPm2AppLogs(app, stream || 'both', lines ? Number(lines) : 120);
  }
}
