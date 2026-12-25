export type AdminRole =
  | 'SUPER_ADMIN'
  | 'FINANCE_ADMIN'
  | 'OPS_ENGINEER'
  | 'PRODUCT_MANAGER'
  | 'AUDITOR';

export type ProductCategory =
  | 'SAAS_APPS'
  | 'GASTRONOMIA_SOCIAL'
  | 'EDUCACAO_GOV'
  | 'INFRA_AUTOMACAO';

export type EnvironmentType = 'PRODUCTION' | 'STAGING' | 'QA' | 'DEV';

export type ServiceStatus = 'ONLINE' | 'WARNING' | 'OFFLINE' | 'INTERNAL' | 'UNKNOWN';

export type CredentialSource = 'MANUAL' | 'SEED' | 'DOCS' | 'ENV' | 'FILE' | 'DB';

export type RiskLevel = 'CRITICAL' | 'MEDIUM' | 'LOW';

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  SAAS_APPS: 'SaaS / Apps',
  GASTRONOMIA_SOCIAL: 'Gastronomia & Social',
  EDUCACAO_GOV: 'Educação & Gov',
  INFRA_AUTOMACAO: 'Infra & Automação'
};

export interface AuthUserDto {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  totpEnabled: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
}

export interface CredentialSummaryDto {
  id: string;
  roleLabel: string;
  loginIdentifier: string | null;
  hasPassword: boolean;
  source: CredentialSource;
  riskLevel: RiskLevel;
  note: string | null;
  keyVersion: number;
  lastRotatedAt: string | null;
  updatedAt: string;
}

export interface ServiceDto {
  id: string;
  name: string;
  runtime: string | null;
  port: string | null;
  stack: string | null;
  vpsPath: string | null;
  databaseName: string | null;
  status: ServiceStatus;
  lastHttpCode: number | null;
  lastLatencyMs: number | null;
  lastCheckedAt: string | null;
}

export interface EnvironmentDto {
  id: string;
  type: EnvironmentType;
  baseUrl: string | null;
  adminUrl: string | null;
  isPrimary: boolean;
  services: ServiceDto[];
}

export interface ProductDto {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string | null;
  notes: string | null;
  status: ServiceStatus;
  lastHttpCode: number | null;
  lastLatencyMs: number | null;
  lastCheckedAt: string | null;
  isPublic: boolean;
  isFeatured: boolean;
  autoDiscovered: boolean;
  publicTagline: string | null;
  publicSummary: string | null;
  publicTags: string[];
  sslExpiresAt: string | null;
  restartCount: number | null;
  memoryMb: number | null;
  primaryUrl: string | null;
  primaryAdminUrl: string | null;
  primaryPort: string | null;
  primaryRuntime: string | null;
  primaryStack: string | null;
  primaryDatabase: string | null;
  primaryVpsPath: string | null;
  riskScore: RiskLevel;
  environments: EnvironmentDto[];
  credentials: CredentialSummaryDto[];
  updatedAt: string;
}

export interface PublicProjectDto {
  slug: string;
  name: string;
  category: ProductCategory;
  tagline: string;
  summary: string;
  url: string;
  tags: string[];
  isFeatured: boolean;
  status: 'ONLINE' | 'WARNING';
  latencyMs: number | null;
}

export interface PublicShowcaseDto {
  updatedAt: string;
  stats: {
    activeProjects: number;
    featuredProjects: number;
    categoriesCount: number;
    technologiesCount: number;
  };
  projects: PublicProjectDto[];
}

export interface VpsProcessDto {
  name: string;
  manager: 'PM2' | 'SYSTEMD' | 'DOCKER';
  status: string;
  memoryMb: number | null;
  restarts: number | null;
  cpuPercent: number | null;
}

export interface VpsSslDto {
  domain: string;
  expiresAt: string;
  daysLeft: number;
}

export interface VpsTelemetryDto {
  hostname: string;
  collectedAt: string;
  uptimeText: string;
  loadAvg: string;
  memory: { totalMb: number; usedMb: number; percent: number };
  swap: { totalMb: number; usedMb: number; percent: number };
  disk: { totalGb: number; usedGb: number; availGb: number; percent: number };
  processes: VpsProcessDto[];
  sslCerts: VpsSslDto[];
  databases: string[];
}

export interface PortalOverviewDto {
  vpsHost: string;
  vpsHostname: string;
  stats: {
    totalProducts: number;
    onlineCount: number;
    offlineCount: number;
    internalCount: number;
    withCredentialsCount: number;
    criticalRiskCount: number;
  };
  products: ProductDto[];
}

export interface AuditLogDto {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  actorEmail: string | null;
  ipAddress: string | null;
  metadata: Record<string, unknown> | null;
  entryHash: string;
  prevHash: string | null;
  createdAt: string;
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

export function evaluateCredentialRisk(
  password: string | null | undefined,
  source: CredentialSource
): RiskLevel {
  if (!password || !password.trim()) {
    return source === 'DB' || source === 'ENV' || source === 'DOCS' ? 'LOW' : 'MEDIUM';
  }
  const normalized = password.trim().toLowerCase();
  if (WEAK_PASSWORDS.has(normalized) || normalized.length < 8) {
    return 'CRITICAL';
  }
  if (source === 'SEED' || source === 'FILE') {
    return 'MEDIUM';
  }
  return 'LOW';
}

export function computeProductRisk(credentials: Array<{ riskLevel: RiskLevel }>): RiskLevel {
  if (credentials.some((c) => c.riskLevel === 'CRITICAL')) return 'CRITICAL';
  if (credentials.some((c) => c.riskLevel === 'MEDIUM')) return 'MEDIUM';
  return 'LOW';
}
