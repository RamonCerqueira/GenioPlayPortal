import crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';

export interface EnvelopePayload {
  secretCiphertext: string;
  secretIv: string;
  secretTag: string;
  encryptedDek: string;
  dekIv: string;
  dekTag: string;
  keyVersion: number;
}

@Injectable()
export class VaultCryptoService {
  private getMasterKey(): Buffer {
    const raw = process.env.VAULT_MASTER_KEY;
    if (!raw || raw.length < 32) {
      throw new Error('VAULT_MASTER_KEY ausente ou muito curta (use 64 chars hex / 32 bytes).');
    }
    return raw.length === 64 && /^[0-9a-fA-F]+$/.test(raw)
      ? Buffer.from(raw, 'hex')
      : crypto.createHash('sha256').update(raw).digest();
  }

  encrypt(plaintext: string): EnvelopePayload {
    const kek = this.getMasterKey();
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

  decrypt(payload: EnvelopePayload): string {
    const kek = this.getMasterKey();

    const dekDecipher = crypto.createDecipheriv('aes-256-gcm', kek, Buffer.from(payload.dekIv, 'base64'));
    dekDecipher.setAuthTag(Buffer.from(payload.dekTag, 'base64'));
    const dek = Buffer.concat([
      dekDecipher.update(Buffer.from(payload.encryptedDek, 'base64')),
      dekDecipher.final()
    ]);

    const secretDecipher = crypto.createDecipheriv('aes-256-gcm', dek, Buffer.from(payload.secretIv, 'base64'));
    secretDecipher.setAuthTag(Buffer.from(payload.secretTag, 'base64'));
    const plaintext = Buffer.concat([
      secretDecipher.update(Buffer.from(payload.secretCiphertext, 'base64')),
      secretDecipher.final()
    ]);

    return plaintext.toString('utf8');
  }
}
