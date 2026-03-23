import { Storage, UrlRecord } from './storage';

export interface UrlStats {
  id: string;
  shortCode: string;
  originalUrl: string;
  clicks: number;
  createdAt: string;
  expiresAt?: string;
  lastAccessedAt?: string;
  customCode: boolean;
  fullShortUrl: string;
}

export interface StatsSummary {
  totalUrls: number;
  totalClicks: number;
  activeUrls: number;
  expiredUrls: number;
  customCodes: number;
}

export class Stats {
  private storage: Storage;
  private baseUrl: string;

  constructor(storage: Storage, baseUrl: string) {
    this.storage = storage;
    this.baseUrl = baseUrl;
  }

  getUrlStats(record: UrlRecord): UrlStats {
    return {
      id: record.id,
      shortCode: record.shortCode,
      originalUrl: record.originalUrl,
      clicks: record.clicks,
      createdAt: new Date(record.createdAt).toISOString(),
      expiresAt: record.expiresAt ? new Date(record.expiresAt).toISOString() : undefined,
      lastAccessedAt: record.lastAccessedAt ? new Date(record.lastAccessedAt).toISOString() : undefined,
      customCode: record.customCode || false,
      fullShortUrl: `${this.baseUrl}/${record.shortCode}`
    };
  }

  getAllStats(): UrlStats[] {
    const records = this.storage.getAll();
    return records.map(record => this.getUrlStats(record));
  }

  getStatsByShortCode(shortCode: string): UrlStats | null {
    const record = this.storage.findByShortCode(shortCode);
    return record ? this.getUrlStats(record) : null;
  }

  getSummary(): StatsSummary {
    const records = this.storage.getAll();
    const now = Date.now();

    return {
      totalUrls: records.length,
      totalClicks: records.reduce((sum, r) => sum + r.clicks, 0),
      activeUrls: records.filter(r => !r.expiresAt || r.expiresAt > now).length,
      expiredUrls: records.filter(r => r.expiresAt && r.expiresAt < now).length,
      customCodes: records.filter(r => r.customCode).length
    };
  }

  getTopUrls(limit: number = 10): UrlStats[] {
    const records = this.storage.getAll();
    const sorted = records.sort((a, b) => b.clicks - a.clicks);
    return sorted.slice(0, limit).map(record => this.getUrlStats(record));
  }

  getRecentUrls(limit: number = 10): UrlStats[] {
    const records = this.storage.getAll();
    const sorted = records.sort((a, b) => b.createdAt - a.createdAt);
    return sorted.slice(0, limit).map(record => this.getUrlStats(record));
  }

  cleanupExpired(): number {
    return this.storage.cleanupExpired();
  }
}
