import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthenticatedRequestUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../identity/guards';
import { ObservabilityService } from './observability.service';

@ApiTags('observability')
@Controller()
export class ObservabilityController {
  constructor(private readonly obs: ObservabilityService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'genioplay-portal-api',
      timestamp: new Date().toISOString()
    };
  }

  @Post('observability/check-all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async checkAll(@CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    const fwd = req.headers['x-forwarded-for'];
    const ip = fwd ? String(fwd).split(',')[0]?.trim() : req.ip;
    return this.obs.checkAll({ id: user.id, email: user.email }, ip);
  }
}
