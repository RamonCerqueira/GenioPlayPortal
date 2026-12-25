import crypto from 'node:crypto';
import {
  PrismaClient,
  ProductCategory,
  EnvironmentType,
  ServiceStatus,
  CredentialSource,
  AccountType
} from '@prisma/client';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function getMasterKey(): Buffer {
  const raw = process.env.VAULT_MASTER_KEY;
  if (!raw || raw.length < 32) {
    throw new Error('VAULT_MASTER_KEY ausente ou inválida (defina 32 bytes hex no .env).');
  }
  return raw.length === 64 && /^[0-9a-fA-F]+$/.test(raw)
    ? Buffer.from(raw, 'hex')
    : crypto.createHash('sha256').update(raw).digest();
}

function encryptEnvelope(plaintext: string) {
  const kek = getMasterKey();
  const keyVersion = Number(process.env.VAULT_KEY_VERSION || 1);
  const dek = crypto.randomBytes(32);

  const secretIv = crypto.randomBytes(12);
  const secretCipher = crypto.createCipheriv('aes-256-gcm', dek, secretIv);
  const secretCiphertext = Buffer.concat([secretCipher.update(plaintext, 'utf8'), secretCipher.final()]);
  const secretTag = secretCipher.getAuthTag();

  const dekIv = crypto.randomBytes(12);
  const dekCipher = crypto.createCipheriv('aes-256-gcm', kek, dekIv);
  const encryptedDek = Buffer.concat([dekCipher.update(dek), dekCipher.final()]);
  const dekTag = dekCipher.getAuthTag();

  return {
    secretCiphertext: secretCiphertext.toString('base64'),
    secretIv: secretIv.toString('base64'),
    secretTag: secretTag.toString('base64'),
    encryptedDek: encryptedDek.toString('base64'),
    dekIv: dekIv.toString('base64'),
    dekTag: dekTag.toString('base64'),
    keyVersion
  };
}

const WEAK_PASSWORDS = new Set([
  'admin',
  '1234',
  '123456',
  '12345678',
  'password',
  'password123',
  'admin123',
  'x1',
  'acesso@123',
  'rag123456'
]);

function evaluateRisk(password: string | undefined, source: CredentialSource): 'CRITICAL' | 'MEDIUM' | 'LOW' {
  if (!password || !password.trim()) {
    return source === 'DB' || source === 'ENV' || source === 'DOCS' ? 'LOW' : 'MEDIUM';
  }
  const norm = password.trim().toLowerCase();
  if (WEAK_PASSWORDS.has(norm) || norm.length < 8) return 'CRITICAL';
  if (source === 'SEED' || source === 'FILE') return 'MEDIUM';
  return 'LOW';
}

interface SeedProduct {
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  notes?: string;
  url?: string;
  adminUrl?: string;
  stack: string;
  runtime: string;
  port: string;
  vpsPath: string;
  database?: string;
  status: ServiceStatus;
  httpCode?: number;
  sortOrder: number;
  credentials: Array<{
    roleLabel: string;
    loginIdentifier?: string;
    password?: string;
    source: CredentialSource;
    note?: string;
  }>;
}

const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: 'genioplay',
    name: 'GenioPlay (Principal)',
    category: 'EDUCACAO_GOV',
    description: 'Plataforma principal GenioPlay com painel admin-master.',
    url: 'https://genioplay.com.br',
    adminUrl: 'https://genioplay.com.br/admin-master',
    stack: 'Next.js + Prisma + PostgreSQL',
    runtime: 'PM2: geniplay',
    port: '3000',
    vpsPath: '/root/genioplay',
    database: 'genioplay',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 1,
    notes: 'Login em /auth/login. Confirmar credencial diretamente no banco PostgreSQL.',
    credentials: [
      { roleLabel: 'Admin Master', source: 'DB', note: 'Rota /admin-master (login em /auth/login).' }
    ]
  },
  {
    slug: 'barberpro',
    name: 'BarberPro',
    category: 'SAAS_APPS',
    description: 'Sistema SaaS de gestão para barbearias.',
    url: 'https://barberpro.genioplay.com.br',
    adminUrl: 'https://barberpro.genioplay.com.br',
    stack: 'Next.js + Prisma + PostgreSQL',
    runtime: 'systemd: barberpro',
    port: '3214',
    vpsPath: '/opt/barberpro/current',
    database: 'barberpro_prod',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 2,
    notes: 'Seed usa variável DEMO_ADMIN_PASSWORD. Env em /opt/barberpro/shared/app.env.',
    credentials: [
      { roleLabel: 'Admin', loginIdentifier: 'admin@barberpro.com', source: 'SEED', note: 'Senha definida via DEMO_ADMIN_PASSWORD.' }
    ]
  },
  {
    slug: 'barberpro-evolution',
    name: 'BarberPro WhatsApp (Evolution API)',
    category: 'INFRA_AUTOMACAO',
    description: 'Instância Docker da Evolution API v2.3.8 para integração WhatsApp.',
    stack: 'Docker + Evolution API v2.3.8 + Redis + Postgres',
    runtime: 'Docker: barberpro-whatsapp-api-1',
    port: '127.0.0.1:8088',
    vpsPath: '/opt/barberpro/shared/evolution',
    database: 'barberpro-whatsapp-db-1',
    status: 'INTERNAL',
    sortOrder: 3,
    notes: 'Acesso interno apenas (127.0.0.1:8088). Pode ser reutilizado para alertas do Control Plane.',
    credentials: [
      {
        roleLabel: 'API Key Global',
        loginIdentifier: 'apikey',
        password: process.env.SEED_EVOLUTION_API_KEY || '',
        source: 'ENV',
        note: 'AUTHENTICATION_API_KEY em /opt/barberpro/shared/evolution/.env'
      }
    ]
  },
  {
    slug: 'pretobar',
    name: 'Preto Bar',
    category: 'GASTRONOMIA_SOCIAL',
    description: 'App e painel de gestão do Preto Bar.',
    url: 'https://pretobar.genioplay.com.br',
    adminUrl: 'https://pretobar.genioplay.com.br/admin',
    stack: 'Next.js 15 (3240) + NestJS API (3241)',
    runtime: 'PM2: pretobar-web / pretobar-api',
    port: '3240 / 3241',
    vpsPath: '/var/www/pretobar',
    database: 'pretobar',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 4,
    notes: 'Troca obrigatória de senha no primeiro acesso em /login.',
    credentials: [
      { roleLabel: 'Superadmin', loginIdentifier: 'ramon@pretobartobar.com', password: process.env.SEED_PRETOBAR_PW || 'Acesso@123', source: 'FILE', note: '.admin-access.local na VPS' },
      { roleLabel: 'Restaurant Admin (Seed)', loginIdentifier: 'ramon@tonopretobar.com.br', password: process.env.SEED_PRETOBAR_SEED_PW || 'PretoBar@2026', source: 'SEED', note: 'prisma/seed.ts' }
    ]
  },
  {
    slug: 'pirambeira',
    name: 'Pirambeira',
    category: 'GASTRONOMIA_SOCIAL',
    description: 'App social/gastronomia e painel administrativo do Pirambeira.',
    url: 'https://pirambeira.genioplay.com.br',
    adminUrl: 'https://pirambeira.genioplay.com.br/admin',
    stack: 'Next.js (3210) + NestJS API (3211)',
    runtime: 'systemd: pirambeira-web / pirambeira-api',
    port: '3210 / 3211',
    vpsPath: '/opt/pirambeira/current',
    database: 'pirambeira',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 5,
    notes: 'Troca de senha obrigatória no primeiro acesso em /primeiro-acesso.',
    credentials: [
      { roleLabel: 'Superadmin / Owner', loginIdentifier: 'ramon@pirambeira.com', password: process.env.SEED_PIRAMBEIRA_PW || 'Acesso@123', source: 'DOCS', note: 'Bootstrap inicial (README.md).' }
    ]
  },
  {
    slug: 'meifacil',
    name: 'MEI Fácil',
    category: 'SAAS_APPS',
    description: 'Plataforma de gestão e serviços para microempreendedores individuais.',
    url: 'https://meifacil.genioplay.com.br',
    adminUrl: 'https://meifacil.genioplay.com.br/admin',
    stack: 'Next.js + PostgreSQL',
    runtime: 'PM2: meifacil',
    port: '3230',
    vpsPath: '/var/www/meifacil',
    database: 'meifacil',
    status: 'ONLINE',
    httpCode: 307,
    sortOrder: 6,
    notes: 'Redireciona para /login (HTTP 307).',
    credentials: [
      { roleLabel: 'Admin', loginIdentifier: 'ramonssa100@gmail.com', source: 'ENV', note: 'ADMIN_EMAIL em /var/www/meifacil/.env' }
    ]
  },
  {
    slug: 'trampos',
    name: 'Trampos',
    category: 'SAAS_APPS',
    description: 'Portal de vagas, missões e serviços com painel admin.',
    url: 'https://trampos.genioplay.com.br',
    adminUrl: 'https://trampos.genioplay.com.br/admin',
    stack: 'Next.js + API tsx + Prisma',
    runtime: 'PM2: trampos-web / trampos-api',
    port: '3815 / 3816',
    vpsPath: '/var/www/trampos',
    database: 'trampos',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 7,
    notes: 'Possui pastas QA e rollback em /var/www/trampos-*-qa.',
    credentials: [
      { roleLabel: 'Admin', loginIdentifier: 'admin@missao.com', password: process.env.SEED_TRAMPOS_PW || '12345678', source: 'SEED', note: 'Seed inicial (prisma/seed.ts).' }
    ]
  },
  {
    slug: 'techfix',
    name: 'TechFix (BuscadorTécnico)',
    category: 'SAAS_APPS',
    description: 'Marketplace e buscador de técnicos (Next.js + NestJS + Redis).',
    url: 'https://techfix.genioplay.com.br',
    adminUrl: 'https://techfix.genioplay.com.br/admin',
    stack: 'Next.js (5279) + NestJS API (5278) + Redis (6381)',
    runtime: 'PM2: buscador-api / buscador-web',
    port: '5278 / 5279',
    vpsPath: '/root/BuscadorTecnico',
    database: 'buscadortecnico',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 8,
    notes: 'Atenção: PM2 buscador-api tem histórico alto de restarts.',
    credentials: [
      { roleLabel: 'Admin', loginIdentifier: 'admin@techfix.com.br', password: process.env.SEED_TECHFIX_PW || 'admin123', source: 'DOCS', note: 'docs/ACESSO_TESTE.md.' }
    ]
  },
  {
    slug: 'deliveryguardian',
    name: 'DeliveryGuardian (RouteGuardian)',
    category: 'SAAS_APPS',
    description: 'Sistema de gestão logística, rotas e entregas.',
    url: 'https://deliveryguardian.genioplay.com.br',
    adminUrl: 'https://deliveryguardian.genioplay.com.br/admin',
    stack: 'Next.js 15 + Prisma + PostgreSQL',
    runtime: 'PM2: delivery-guardian (cluster x2)',
    port: '7171',
    vpsPath: '/root/RouteGuardian',
    database: 'routeguardian',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 9,
    credentials: [
      { roleLabel: 'Admin', loginIdentifier: 'admin@guardian.com', password: process.env.SEED_GUARDIAN_PW || 'password123', source: 'SEED', note: 'Seed inicial (prisma/seed.ts).' },
      { roleLabel: 'Supervisor', loginIdentifier: 'supervisor@guardian.com', password: process.env.SEED_GUARDIAN_PW || 'password123', source: 'SEED', note: 'Seed inicial.' }
    ]
  },
  {
    slug: 'rag',
    name: 'RAG OS',
    category: 'SAAS_APPS',
    description: 'Workspace e sistema operacional RAG.',
    url: 'https://rag.genioplay.com.br',
    adminUrl: 'https://rag.genioplay.com.br/dashboard',
    stack: 'Next.js + Prisma + PostgreSQL',
    runtime: 'PM2: rag',
    port: '3231',
    vpsPath: '/var/www/rag',
    database: 'rag',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 10,
    credentials: [
      { roleLabel: 'Owner / Fundador', loginIdentifier: 'ramon@rag.os', password: process.env.SEED_RAG_PW || 'rag123456', source: 'SEED', note: 'prisma/seed.mjs.' }
    ]
  },
  {
    slug: 'richards',
    name: 'Richards (Justiceiros do X1 Academy)',
    category: 'EDUCACAO_GOV',
    description: 'Área de membros e painel administrativo de cursos.',
    url: 'https://richards.genioplay.com.br',
    adminUrl: 'https://richards.genioplay.com.br/dashboard',
    stack: 'Next.js 15 + Prisma + Redis (6380)',
    runtime: 'PM2: Richards',
    port: '3001',
    vpsPath: '/root/Richards',
    database: 'richards',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 11,
    credentials: [
      { roleLabel: 'System Admin (Master)', loginIdentifier: 'ramonssa100@gmail.com', password: process.env.SEED_RICHARDS_PW || '', source: 'SEED', note: 'Script scratch/create_admin.js.' },
      { roleLabel: 'Admin (Docs)', loginIdentifier: 'ramon', password: process.env.SEED_RICHARDS_DOC_PW || 'x1', source: 'DOCS', note: 'docs/credenciais_acesso.md.' }
    ]
  },
  {
    slug: 'kandidatu',
    name: 'Kandidatu',
    category: 'SAAS_APPS',
    description: 'Plataforma web e API Django com Django Admin.',
    url: 'https://kandidatu.genioplay.com.br',
    adminUrl: 'https://kandidatu.genioplay.com.br/admin/',
    stack: 'Django + Gunicorn + Dist Frontend',
    runtime: 'systemd: kandidatu',
    port: '3220',
    vpsPath: '/opt/kandidatu/current',
    database: 'kandidatu',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 12,
    credentials: [
      { roleLabel: 'Super Administrador', loginIdentifier: 'admin@kandidatu.gw', password: process.env.SEED_KANDIDATU_PW || '', source: 'DOCS', note: 'backend/README.md (Web, API e /admin/).' }
    ]
  },
  {
    slug: 'mgbp',
    name: 'MGBP',
    category: 'EDUCACAO_GOV',
    description: 'Portal institucional MGBP com Django + frontend dist.',
    url: 'https://mgbp.genioplay.com.br',
    adminUrl: 'https://mgbp.genioplay.com.br/admin',
    stack: 'Django + Gunicorn + Frontend Dist',
    runtime: 'systemd: mgbp',
    port: '3213',
    vpsPath: '/var/www/mgbp',
    database: 'mgbp_prod',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 13,
    credentials: [
      { roleLabel: 'Admin Geral', loginIdentifier: 'ibraibrex@gmail.com', password: process.env.SEED_MGBP_PW || '1234', source: 'SEED', note: 'backend/seed.py (recomenda-se trocar).' }
    ]
  },
  {
    slug: 'celebrate',
    name: 'Celebrate',
    category: 'GASTRONOMIA_SOCIAL',
    description: 'Plataforma de eventos e convites Celebrate.',
    url: 'https://celebrate.genioplay.com.br',
    adminUrl: 'https://celebrate.genioplay.com.br/admin',
    stack: 'Node.js + Static Dist + Prisma',
    runtime: 'PM2: celebrate-backend',
    port: '3101',
    vpsPath: '/var/www/celebrate',
    database: 'celebrate',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 14,
    credentials: [
      { roleLabel: 'Administrador', loginIdentifier: 'admin@marcelle15.com', password: process.env.SEED_CELEBRATE_PW || 'admin', source: 'SEED', note: 'marcelle/prisma/seed.ts.' }
    ]
  },
  {
    slug: 'matchanimal',
    name: 'MatchAnimal',
    category: 'GASTRONOMIA_SOCIAL',
    description: 'Aplicativo e API em tempo real com Socket.IO.',
    url: 'https://matchanimal.genioplay.com.br',
    adminUrl: 'https://matchanimal.genioplay.com.br',
    stack: 'NestJS/Node + Socket.IO + Web Export',
    runtime: 'PM2: matchanimal-api',
    port: '3212',
    vpsPath: '/var/www/matchanimal',
    database: 'matchanimal_prod',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 15,
    notes: 'Acesso admin controlado via allowlist ADMIN_EMAILS / ADMIN_USER_IDS.',
    credentials: []
  },
  {
    slug: 'proximous',
    name: 'Proximous',
    category: 'SAAS_APPS',
    description: 'Aplicação Proximous com backend Python e frontend web.',
    url: 'https://proximous.genioplay.com.br',
    adminUrl: 'https://proximous.genioplay.com.br',
    stack: 'Python API (8700) + Next.js/Serve (8701)',
    runtime: 'PM2: proximous-backend / proximous-web',
    port: '8700 / 8701',
    vpsPath: '/var/www/proximous',
    database: 'proximous',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 16,
    credentials: []
  },
  {
    slug: 'vitrine',
    name: 'Vitrine',
    category: 'SAAS_APPS',
    description: 'Catálogo e loja Vitrine com API Prisma.',
    url: 'https://vitrine.genioplay.com.br',
    adminUrl: 'https://vitrine.genioplay.com.br',
    stack: 'Node.js + Prisma + Static Dist',
    runtime: 'PM2: vitrine-api',
    port: '5001',
    vpsPath: '/var/www/vitrine',
    database: 'vitrine',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 17,
    notes: 'Banco de desenvolvimento separado: vitrine_dev.',
    credentials: []
  },
  {
    slug: 'escolatakir',
    name: 'EscolaTakir',
    category: 'EDUCACAO_GOV',
    description: 'Sistema de gestão escolar multi-tenant (Java + Web).',
    url: 'https://escolatakir.genioplay.com.br',
    adminUrl: 'https://escolatakir.genioplay.com.br',
    stack: 'Java (API) + Frontend Web',
    runtime: 'PM2: escola-front + Java PID',
    port: '7000 / 7001',
    vpsPath: '/root/EscolaTakir',
    database: 'takir/.env',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 18,
    credentials: [
      { roleLabel: 'Admin Escola', loginIdentifier: 'admin@escola.com', source: 'DOCS', note: 'POST /v1/api/users/auth.' }
    ]
  },
  {
    slug: 'validacaocertificado',
    name: 'Validação de Certificado (Gov Painel)',
    category: 'EDUCACAO_GOV',
    description: 'Painel governamental para validação de certificados EscolaTakir.',
    url: 'https://validacaocertificado.genioplay.com.br',
    adminUrl: 'https://validacaocertificado.genioplay.com.br',
    stack: 'Static SPA + Java API (7000)',
    runtime: 'PM2: gov-painel',
    port: '7004 / 7000',
    vpsPath: '/root/EscolaTakir/CENTRAL/gov-painel',
    database: 'EscolaTakir (central)',
    status: 'ONLINE',
    httpCode: 200,
    sortOrder: 19,
    credentials: []
  },
  {
    slug: 'licenciamento',
    name: 'Licenciamento',
    category: 'EDUCACAO_GOV',
    description: 'Módulo administrativo de licenciamento EscolaTakir.',
    url: 'http://licenciamento.genioplay.com.br',
    adminUrl: 'http://licenciamento.genioplay.com.br',
    stack: 'Node.js (admin-api / admin-painel)',
    runtime: 'Portas 7002 / 7005',
    port: '7002 / 7005',
    vpsPath: '/root/EscolaTakir/Licenciamento',
    status: 'OFFLINE',
    httpCode: 0,
    sortOrder: 20,
    notes: 'Sem SSL no nginx e offline na verificação inicial.',
    credentials: []
  },
  {
    slug: 'n8n',
    name: 'n8n (Automações)',
    category: 'INFRA_AUTOMACAO',
    description: 'Orquestrador de automações e workflows n8n.',
    url: 'https://n8n.genioplay.com.br',
    adminUrl: 'https://n8n.genioplay.com.br',
    stack: 'n8n (proxy para porta 5678)',
    runtime: 'Serviço parado / offline',
    port: '5678',
    vpsPath: '-',
    status: 'OFFLINE',
    httpCode: 502,
    sortOrder: 21,
    notes: 'Retornando 502 Bad Gateway — serviço parado na VPS.',
    credentials: []
  }
];

const DEFAULT_LEDGER_ACCOUNTS: Array<{ code: string; name: string; type: AccountType }> = [
  { code: '1.1.01', name: 'Caixa / Bancos', type: 'ASSET' },
  { code: '1.1.02', name: 'Gateways a Receber', type: 'ASSET' },
  { code: '2.1.01', name: 'Impostos a Recolher', type: 'LIABILITY' },
  { code: '2.1.02', name: 'Reembolsos / Chargebacks', type: 'LIABILITY' },
  { code: '3.1.01', name: 'Capital Social / Retiradas', type: 'EQUITY' },
  { code: '4.1.01', name: 'Receita de Assinaturas (MRR)', type: 'REVENUE' },
  { code: '4.1.02', name: 'Receita de Vendas Únicas / Serviços', type: 'REVENUE' },
  { code: '5.1.01', name: 'Infraestrutura & VPS', type: 'EXPENSE' },
  { code: '5.1.02', name: 'Taxas de Gateway', type: 'EXPENSE' },
  { code: '5.1.03', name: 'APIs de IA & WhatsApp', type: 'EXPENSE' },
  { code: '5.1.04', name: 'Domínios & Licenças', type: 'EXPENSE' },
  { code: '5.1.05', name: 'Marketing & Aquisição', type: 'EXPENSE' }
];

async function main() {
  const email = (process.env.INITIAL_ADMIN_EMAIL || 'ramon@genioplay.com.br').trim().toLowerCase();
  const name = process.env.INITIAL_ADMIN_NAME || 'Ramon Admin Master';
  const password = process.env.INITIAL_ADMIN_PASSWORD || 'Portal@2026!Adm';

  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name,
      passwordHash: hashPassword(password),
      role: 'SUPER_ADMIN',
      isActive: true,
      mustChangePassword: true
    }
  });
  console.log(`[SEED] Admin Master pronto: ${email}`);

  const ibraEmail = 'ibra@genioplay.com.br';
  const ibraInitialPw = process.env.INITIAL_IBRA_PASSWORD || 'GenioPlay@Ibra2026';
  await prisma.adminUser.upsert({
    where: { email: ibraEmail },
    update: { name: 'Ibra Có' },
    create: {
      email: ibraEmail,
      name: 'Ibra Có',
      passwordHash: hashPassword(ibraInitialPw),
      role: 'SUPER_ADMIN',
      isActive: true,
      mustChangePassword: true
    }
  });
  console.log(`[SEED] Admin Ibra Có pronto: ${ibraEmail}`);

  await prisma.portalSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      autoPublishDiscovered: false,
      ignoredDomains: ['portal.genioplay.com.br', 'localhost']
    }
  });

  for (const acc of DEFAULT_LEDGER_ACCOUNTS) {
    await prisma.ledgerAccount.upsert({
      where: { code: acc.code },
      update: {},
      create: acc
    });
  }
  console.log(`[SEED] Plano de contas contábil (${DEFAULT_LEDGER_ACCOUNTS.length} contas) pronto.`);

  const FEATURED_SLUGS = new Set([
    'genioplay',
    'barberpro',
    'pretobar',
    'pirambeira',
    'meifacil',
    'trampos',
    'techfix'
  ]);
  const PRIVATE_ONLY_SLUGS = new Set(['barberpro-evolution', 'n8n', 'licenciamento']);

  for (const item of SEED_PRODUCTS) {
    const isPublic = !PRIVATE_ONLY_SLUGS.has(item.slug) && item.status === 'ONLINE' && Boolean(item.url?.startsWith('https://'));
    const isFeatured = isPublic && FEATURED_SLUGS.has(item.slug);
    const publicTags = item.stack
      .split(/[+,]/)
      .map((t) => t.replace(/\([^)]*\)/g, '').trim())
      .filter((t) => t && t.length <= 24)
      .slice(0, 4);

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        category: item.category,
        description: item.description,
        notes: item.notes ?? null,
        status: item.status,
        lastHttpCode: item.httpCode ?? null,
        sortOrder: item.sortOrder,
        isPublic,
        isFeatured,
        publicTagline: item.description,
        publicSummary: item.description,
        publicTags
      },
      create: {
        slug: item.slug,
        name: item.name,
        category: item.category,
        description: item.description,
        notes: item.notes ?? null,
        status: item.status,
        lastHttpCode: item.httpCode ?? null,
        sortOrder: item.sortOrder,
        isPublic,
        isFeatured,
        publicTagline: item.description,
        publicSummary: item.description,
        publicTags
      }
    });

    const env = await prisma.projectEnvironment.upsert({
      where: {
        productId_type: { productId: product.id, type: EnvironmentType.PRODUCTION }
      },
      update: {
        baseUrl: item.url ?? null,
        adminUrl: item.adminUrl ?? null,
        isPrimary: true
      },
      create: {
        productId: product.id,
        type: EnvironmentType.PRODUCTION,
        baseUrl: item.url ?? null,
        adminUrl: item.adminUrl ?? null,
        isPrimary: true
      }
    });

    const existingServices = await prisma.projectService.count({ where: { environmentId: env.id } });
    if (existingServices === 0) {
      await prisma.projectService.create({
        data: {
          environmentId: env.id,
          name: `${item.slug}-primary`,
          runtime: item.runtime,
          port: item.port,
          stack: item.stack,
          vpsPath: item.vpsPath,
          databaseName: item.database ?? null,
          status: item.status,
          lastHttpCode: item.httpCode ?? null
        }
      });
    }

    const existingCreds = await prisma.projectCredential.count({ where: { productId: product.id } });
    if (existingCreds === 0 && item.credentials.length > 0) {
      for (const cred of item.credentials) {
        const enc = cred.password ? encryptEnvelope(cred.password) : null;
        await prisma.projectCredential.create({
          data: {
            productId: product.id,
            roleLabel: cred.roleLabel,
            loginIdentifier: cred.loginIdentifier ?? null,
            secretCiphertext: enc?.secretCiphertext ?? null,
            secretIv: enc?.secretIv ?? null,
            secretTag: enc?.secretTag ?? null,
            encryptedDek: enc?.encryptedDek ?? null,
            dekIv: enc?.dekIv ?? null,
            dekTag: enc?.dekTag ?? null,
            keyVersion: enc?.keyVersion ?? 1,
            source: cred.source,
            riskLevel: evaluateRisk(cred.password, cred.source),
            note: cred.note ?? null
          }
        });
      }
    }
  }

  console.log(`[SEED] ${SEED_PRODUCTS.length} projetos da VPS cadastrados com Envelope Encryption.`);
}

main()
  .catch((err) => {
    console.error('[SEED ERROR]', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
