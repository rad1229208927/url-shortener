import * as fs from 'fs';
import * as path from 'path';

export interface UrlRecord {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: number;
  expiresAt?: number;
  clicks: number;
  lastAccessedAt?: number;
  customCode?: boolean;
}

export interface StorageData {
  urls: Record<string, UrlRecord>;
  shortCodes: Record<string, string>;
}

export class Storage {
  private data: StorageData;
  private filePath: string;
  private useFileStorage: boolean;

  constructor(useFileStorage: boolean = false, filePath?: string) {
    this.useFileStorage = useFileStorage;
    this.filePath = filePath || path.join(process.cwd(), 'data', 'urls.json');
    
    if (useFileStorage) {
      this.data = this.loadFromFile();
    } else {
      this.data = { urls: {}, shortCodes: {} };
    }
  }

  private loadFromFile(): StorageData {
    try {
      if (fs.existsSync(this.filePath)) {
        const content = fs.readFileSync(this.filePath, 'utf-8');
        return JSON.parse(content);
      }
    } catch (error) {
      console.error('Error loading storage file:', error);
    }
    
    // Ensure directory exists
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    return { urls: {}, shortCodes: {} };
  }

  private saveToFile(): void {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Error saving storage file:', error);
    }
  }

  private persist(): void {
    if (this.useFileStorage) {
      this.saveToFile();
    }
  }

  save(record: UrlRecord): void {
    this.data.urls[record.id] = record;
    this.data.shortCodes[record.shortCode] = record.id;
    this.persist();
  }

  findById(id: string): UrlRecord | undefined {
    return this.data.urls[id];
  }

  findByShortCode(shortCode: string): UrlRecord | undefined {
    const id = this.data.shortCodes[shortCode];
    return id ? this.data.urls[id] : undefined;
  }

  incrementClicks(shortCode: string): void {
    const record = this.findByShortCode(shortCode);
    if (record) {
      record.clicks++;
      record.lastAccessedAt = Date.now();
      this.persist();
    }
  }

  delete(id: string): boolean {
    const record = this.data.urls[id];
    if (record) {
      delete this.data.urls[id];
      delete this.data.shortCodes[record.shortCode];
      this.persist();
      return true;
    }
    return false;
  }

  getAll(): UrlRecord[] {
    return Object.values(this.data.urls);
  }

  cleanupExpired(): number {
    const now = Date.now();
    let count = 0;
    
    for (const record of Object.values(this.data.urls)) {
      if (record.expiresAt && record.expiresAt < now) {
        this.delete(record.id);
        count++;
      }
    }
    
    return count;
  }

  isShortCodeTaken(shortCode: string): boolean {
    return shortCode in this.data.shortCodes;
  }
}
