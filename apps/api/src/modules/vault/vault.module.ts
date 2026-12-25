import { Module } from '@nestjs/common';
import { VaultCryptoService } from './vault-crypto.service';
import { VaultService } from './vault.service';
import { VaultController } from './vault.controller';

@Module({
  controllers: [VaultController],
  providers: [VaultCryptoService, VaultService],
  exports: [VaultService, VaultCryptoService]
})
export class VaultModule {}
