import { v4 as uuidv4 } from 'uuid';
import { Storage, UrlRecord } from './storage';

export interface ShortenerOptions {
  baseUrl: string;
  codeLength?: number;
  customCodeAllowed?: boolean;
  defaultExpiryHours?: number;
}

export class Shortener {
  private storage: Storage;
  private options: ShortenerOptions;
  private readonly BASE62_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  constructor(storage: Storage, options: ShortenerOptions) {
    this.storage = storage;
    this.options = {
      codeLength: 6,
      customCodeAllowed: true,
      defaultExpiryHours: 0, // 0 means no expiry
      ...options
    };
  }

  generateShortCode(length: number = this.options.codeLength!): string {
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * this.BASE62_CHARS.length);
      result += this.BASE62_CHARS[randomIndex];
    }
    return result;
  }

  generateUniqueShortCode(length: number = this.options.codeLength!): string {
    let shortCode: string;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      shortCode = this.generateShortCode(length);
      attempts++;
      
      if (attempts > maxAttempts) {
        length++;
        attempts = 0;
      }
    } while (this.storage.isShortCodeTaken(shortCode));

    return shortCode;
  }

  validateCustomCode(code: string): boolean {
    if (!code || code.length < 3 || code.length > 20) {
      return false;
    }
    
    const validPattern = /^[a-zA-Z0-9-_]+$/;
    return validPattern.test(code);
  }

  validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  createShortUrl(
    originalUrl: string,
    customCode?: string,
    expiryHours?: number
  ): UrlRecord | null {
    if (!this.validateUrl(originalUrl)) {
      return null;
    }

    let shortCode: string;
    let isCustom = false;

    if (customCode) {
      if (!this.options.customCodeAllowed) {
        return null;
      }

      if (!this.validateCustomCode(customCode)) {
        return null;
      }

      if (this.storage.isShortCodeTaken(customCode)) {
        return null;
      }

      shortCode = customCode;
      isCustom = true;
    } else {
      shortCode = this.generateUniqueShortCode();
    }

    const expiresAt = expiryHours && expiryHours > 0
      ? Date.now() + (expiryHours * 60 * 60 * 1000)
      : undefined;

    const record: UrlRecord = {
      id: uuidv4(),
      originalUrl,
      shortCode,
      createdAt: Date.now(),
      expiresAt,
      clicks: 0,
      customCode: isCustom
    };

    this.storage.save(record);
    return record;
  }

  getFullShortUrl(record: UrlRecord): string {
    return `${this.options.baseUrl}/${record.shortCode}`;
  }
}
