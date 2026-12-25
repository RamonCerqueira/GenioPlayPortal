import { Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import type { Request } from 'express';
import { AuthenticatedRequestUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../identity/guards';
import { LedgerService } from './ledger.service';

class QuickEntryDto {
  @IsEnum(['REVENUE', 'EXPENSE'])
  type!: 'REVENUE' | 'EXPENSE';

  @IsEnum(['STRIPE', 'PIX', 'MANUAL'])
  source!: 'STRIPE' | 'PIX' | 'MANUAL';

  @IsString()
  @MinLength(2)
  description!: string;

  @IsNumber()
  @Min(1)
  amountCents!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  gatewayFeeCents?: number;

  @IsOptional()
  @IsString()
  productId?: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  competenceDate?: string;
}

function getIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0]?.trim() || 'unknown';
  return req.ip || req.socket.remoteAddress || 'unknown';
}

@ApiTags('ledger')
@Controller('ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LedgerController {
  constructor(private readonly ledger: LedgerService) {}

  @Get('accounts')
  @Roles('SUPER_ADMIN', 'FINANCE_ADMIN', 'AUDITOR')
  accounts() {
    return this.ledger.listAccounts();
  }

  @Get('summary')
  @Roles('SUPER_ADMIN', 'FINANCE_ADMIN', 'AUDITOR')
  summary(@Query('month') month?: string) {
    return this.ledger.getSummary(month);
  }

  @Get('entries')
  @Roles('SUPER_ADMIN', 'FINANCE_ADMIN', 'AUDITOR')
  entries(
    @Query('limit') limit?: string,
    @Query('productId') productId?: string,
    @Query('source') source?: string
  ) {
    return this.ledger.listEntries(limit ? Number(limit) : 50, productId, source);
  }

  @Post('entries')
  @Roles('SUPER_ADMIN', 'FINANCE_ADMIN')
  create(@Body() dto: QuickEntryDto, @CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.ledger.createQuickEntry(dto, { id: user.id, email: user.email }, getIp(req));
  }

  @Delete('entries/:id')
  @Roles('SUPER_ADMIN')
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.ledger.removeEntry(id, { id: user.id, email: user.email }, getIp(req));
  }
}
