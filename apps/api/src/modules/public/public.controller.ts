import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { PublicProjectDto, PublicShowcaseDto } from '@genioplay/shared-types';
import { PrismaService } from '../../prisma/prisma.service';

@ApiTags('public')
@Controller('public')
export class PublicController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('showcase')
  async showcase(): Promise<PublicShowcaseDto> {
    const rows = await this.prisma.product.findMany({
      where: {
        isPublic: true,
        status: { in: ['ONLINE', 'WARNING'] }
      },
      include: {
        environments: {
          where: { isPrimary: true },
          select: { baseUrl: true }
        }
      },
      orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { name: 'asc' }]
    });

    const projects: PublicProjectDto[] = [];
    const techSet = new Set<string>();
    const categorySet = new Set<string>();

    for (const r of rows) {
      const url = r.environments[0]?.baseUrl;
      if (!url || !url.startsWith('http')) continue;
      const tags = (r.publicTags || []).slice(0, 5);
      tags.forEach((t) => techSet.add(t.toLowerCase()));
      categorySet.add(r.category);

      projects.push({
        slug: r.slug,
        name: r.name,
        category: r.category,
        tagline: r.publicTagline || r.description || 'Plataforma em produção no ecossistema GenioPlay.',
        summary: r.publicSummary || r.description || 'Aplicação web em operação contínua na nuvem.',
        url,
        tags,
        isFeatured: r.isFeatured,
        status: r.status === 'WARNING' ? 'WARNING' : 'ONLINE',
        latencyMs: r.lastLatencyMs
      });
    }

    return {
      updatedAt: new Date().toISOString(),
      stats: {
        activeProjects: projects.length,
        featuredProjects: projects.filter((p) => p.isFeatured).length,
        categoriesCount: categorySet.size,
        technologiesCount: techSet.size
      },
      projects
    };
  }
}
