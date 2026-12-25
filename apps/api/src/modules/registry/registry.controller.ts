import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import type { ProductCategory } from '@prisma/client';
import type { Request } from 'express';
import { AuthenticatedRequestUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../identity/guards';
import { RegistryService } from './registry.service';

class CreateProductDto {
  @IsOptional()
  @IsString()
  slug?: string;

  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsEnum(['SAAS_APPS', 'GASTRONOMIA_SOCIAL', 'EDUCACAO_GOV', 'INFRA_AUTOMACAO'])
  category?: ProductCategory;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  baseUrl?: string;

  @IsOptional()
  @IsString()
  adminUrl?: string;

  @IsOptional()
  @IsString()
  stack?: string;

  @IsOptional()
  @IsString()
  runtime?: string;

  @IsOptional()
  @IsString()
  port?: string;

  @IsOptional()
  @IsString()
  vpsPath?: string;

  @IsOptional()
  @IsString()
  databaseName?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsString()
  publicTagline?: string;

  @IsOptional()
  @IsString()
  publicSummary?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  publicTags?: string[];
}

class UpdateProductDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(['SAAS_APPS', 'GASTRONOMIA_SOCIAL', 'EDUCACAO_GOV', 'INFRA_AUTOMACAO'])
  category?: ProductCategory;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  baseUrl?: string;

  @IsOptional()
  @IsString()
  adminUrl?: string;

  @IsOptional()
  @IsString()
  stack?: string;

  @IsOptional()
  @IsString()
  runtime?: string;

  @IsOptional()
  @IsString()
  port?: string;

  @IsOptional()
  @IsString()
  vpsPath?: string;

  @IsOptional()
  @IsString()
  databaseName?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsString()
  publicTagline?: string;

  @IsOptional()
  @IsString()
  publicSummary?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  publicTags?: string[];
}

function getIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0]?.trim() || 'unknown';
  return req.ip || req.socket.remoteAddress || 'unknown';
}

@ApiTags('registry')
@Controller('registry')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RegistryController {
  constructor(private readonly registry: RegistryService) {}

  @Get('overview')
  async overview() {
    return this.registry.getOverview();
  }

  @Get('products/:slug')
  async detail(@Param('slug') slug: string) {
    return this.registry.getBySlug(slug);
  }

  @Post('products')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async create(@Body() dto: CreateProductDto, @CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.registry.create(dto, { id: user.id, email: user.email }, getIp(req));
  }

  @Put('products/:id')
  @Roles('SUPER_ADMIN', 'OPS_ENGINEER')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() user: AuthenticatedRequestUser,
    @Req() req: Request
  ) {
    return this.registry.update(id, dto, { id: user.id, email: user.email }, getIp(req));
  }

  @Delete('products/:id')
  @Roles('SUPER_ADMIN')
  async remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedRequestUser, @Req() req: Request) {
    return this.registry.remove(id, { id: user.id, email: user.email }, getIp(req));
  }
}
