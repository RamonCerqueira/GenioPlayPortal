import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import type { CredentialSource } from '@prisma/client';
import type { Request } from 'express';
import { AuthenticatedRequestUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../identity/guards';
import { VaultService } from './vault.service';

class CreateCredentialDto {
  @IsString()
  productId!: string;

  @IsString()
  @MinLength(1)
  roleLabel!: string;

  @IsOptional()
  @IsString()
  loginIdentifier?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsEnum(['MANUAL', 'SEED', 'DOCS', 'ENV', 'FILE', 'DB'])
  source?: CredentialSource;

  @IsOptional()
  @IsString()
  note?: string;
}

class UpdateCredentialDto {
  @IsOptional()
  @IsString()
  roleLabel?: string;

  @IsOptional()
  @IsString()
  loginIdentifier?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsEnum(['MANUAL', 'SEED', 'DOCS', 'ENV', 'FILE', 'DB'])
  source?: CredentialSource;

  @IsOptional()
  @IsString()
  note?: string;
}

function getIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0]?.trim() || 'unknown';
  return req.ip || req.socket.remoteAddress || 'unknown';
}

@ApiTags('vault')
@Controller('vault')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VaultController {
  constructor(private readonly vault: VaultService) {}

  @Get('hygiene')
  @Roles('SUPER_ADMIN', 'AUDITOR')
  async hygiene() {
    return { items: await this.vault.getHygieneReport() };
  }

  @Post(':id/reveal')
  @Roles('SUPER_ADMIN')
  async reveal(@Param('id') id: string, @CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.vault.reveal(id, { id: user.id, email: user.email }, getIp(req));
  }

  @Post('credentials')
  @Roles('SUPER_ADMIN')
  async create(@Body() dto: CreateCredentialDto, @CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.vault.create(dto, { id: user.id, email: user.email }, getIp(req));
  }

  @Put(':id')
  @Roles('SUPER_ADMIN')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCredentialDto,
    @CurrentUser() user: AuthenticatedRequestUser,
    @Req() req: Request
  ) {
    return this.vault.update(id, dto, { id: user.id, email: user.email }, getIp(req));
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN')
  async remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.vault.remove(id, { id: user.id, email: user.email }, getIp(req));
  }
}
