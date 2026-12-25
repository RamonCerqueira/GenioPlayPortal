import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RolesGuard, Roles } from '../identity/guards';
import { AuditService } from './audit.service';

@ApiTags('audit')
@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get('logs')
  @Roles('SUPER_ADMIN', 'AUDITOR')
  async listLogs(@Query('limit') limit?: string) {
    return { logs: await this.audit.listRecent(limit ? Number(limit) : 50) };
  }
}
