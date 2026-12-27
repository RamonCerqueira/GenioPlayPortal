import { Module } from '@nestjs/common';
import { BillingController, SyncController } from './modules/billing/billing.controller';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuditModule } from './modules/audit/audit.module';
import { IdentityModule } from './modules/identity/identity.module';
import { VaultModule } from './modules/vault/vault.module';
import { RegistryModule } from './modules/registry/registry.module';
import { ObservabilityModule } from './modules/observability/observability.module';
import { PublicModule } from './modules/public/public.module';
import { DiscoveryModule } from './modules/discovery/discovery.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { LedgerModule } from './modules/ledger/ledger.module';

@Module({
  controllers: [BillingController, SyncController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    PrismaModule,
    AuditModule,
    IdentityModule,
    VaultModule,
    RegistryModule,
    ObservabilityModule,
    PublicModule,
    DiscoveryModule,
    NotificationsModule,
    LedgerModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ]
})
export class AppModule {}
