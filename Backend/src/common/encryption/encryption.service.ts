import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly key: Buffer;
  private readonly algorithm = 'aes-256-cbc';
  constructor(private configService: ConfigService) {
    const secretKey = this.configService.get<string>('AES_ENCRYPTION_KEY');
    if (!secretKey) {
      throw new InternalServerErrorException(
        'AES_ENCRYPTION_KEY is not defined in environment variables',
      );
    }
    this.key = Buffer.from(secretKey, 'hex');
  }

  /**
   * This function encrypt the string character accroding to the
   * secret key and a IV
   * @param text to encrypt
   *  @returns a string format like: iv:encrypted_content
   */
  encrypt(text: string): string {
    try {
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
      let encrypted = cipher.update(text, 'utf-8', 'hex');
      encrypted += cipher.final('hex');
      return `${iv.toString('hex')}:${encrypted}`;
    } catch (error) {
      throw new InternalServerErrorException(
        'Encryption failed',
        error.message,
      );
    }
  }

  /**
   * This function decrypt the string encrypted based on the secret and IV
   * @param hash to decrypt
   * @returns the original plain text
   */
  decrypt(hash: string): string {
    try {
      const parts = hash.split(':');
      if (parts.length !== 2) {
        throw new Error('Invalid encrypted data format');
      }
      const iv = Buffer.from(parts[0], 'hex');
      const encryptedText = parts[1];
      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      let decrypt = decipher.update(encryptedText, 'hex', 'utf-8');
      decrypt += decipher.final('utf-8');
      return decrypt;
    } catch (error) {
      throw new InternalServerErrorException(
        'Decryption failed',
        error.message,
      );
    }
  }
}
