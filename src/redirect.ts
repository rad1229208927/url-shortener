import { Request, Response } from 'express';
import { Storage, UrlRecord } from './storage';

export interface RedirectResult {
  success: boolean;
  originalUrl?: string;
  error?: string;
  record?: UrlRecord;
}

export class RedirectHandler {
  private storage: Storage;

  constructor(storage: Storage) {
    this.storage = storage;
  }

  handleRedirect(shortCode: string): RedirectResult {
    const record = this.storage.findByShortCode(shortCode);

    if (!record) {
      return {
        success: false,
        error: 'Short URL not found'
      };
    }

    if (record.expiresAt && record.expiresAt < Date.now()) {
      return {
        success: false,
        error: 'Short URL has expired',
        record
      };
    }

    this.storage.incrementClicks(shortCode);

    return {
      success: true,
      originalUrl: record.originalUrl,
      record
    };
  }

  sendRedirect(res: Response, result: RedirectResult): void {
    if (result.success && result.originalUrl) {
      res.redirect(result.originalUrl);
    } else {
      res.status(404).json({
        error: result.error || 'Not found',
        success: false
      });
    }
  }
}

export function createRedirectHandler(storage: Storage) {
  const handler = new RedirectHandler(storage);

  return {
    handle: (shortCode: string) => handler.handleRedirect(shortCode),
    send: (res: Response, result: RedirectResult) => handler.sendRedirect(res, result)
  };
}
