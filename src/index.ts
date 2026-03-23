import express, { Request, Response } from 'express';
import { Storage } from './storage';
import { Shortener } from './shortener';
import { RedirectHandler } from './redirect';
import { Stats } from './stats';

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const USE_FILE_STORAGE = process.env.FILE_STORAGE === 'true';
const STORAGE_PATH = process.env.STORAGE_PATH;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize modules
const storage = new Storage(USE_FILE_STORAGE, STORAGE_PATH);
const shortener = new Shortener(storage, { baseUrl: BASE_URL });
const redirectHandler = new RedirectHandler(storage);
const stats = new Stats(storage, BASE_URL);

// Cleanup expired URLs every hour
setInterval(() => {
  const cleaned = stats.cleanupExpired();
  if (cleaned > 0) {
    console.log(`Cleaned up ${cleaned} expired URLs`);
  }
}, 60 * 60 * 1000);

// Routes

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Create short URL
app.post('/api/shorten', (req: Request, res: Response) => {
  const { url, customCode, expiryHours } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  const record = shortener.createShortUrl(url, customCode, expiryHours);

  if (!record) {
    return res.status(400).json({ 
      error: 'Failed to create short URL. Invalid URL or custom code not available.' 
    });
  }

  res.status(201).json({
    success: true,
    data: stats.getUrlStats(record)
  });
});

// Redirect to original URL
app.get('/:shortCode', (req: Request, res: Response) => {
  const shortCode = Array.isArray(req.params.shortCode) ? req.params.shortCode[0] : req.params.shortCode;
  const result = redirectHandler.handleRedirect(shortCode);
  redirectHandler.sendRedirect(res, result);
});

// Get URL stats
app.get('/api/stats/:shortCode', (req: Request, res: Response) => {
  const shortCode = Array.isArray(req.params.shortCode) ? req.params.shortCode[0] : req.params.shortCode;
  const urlStats = stats.getStatsByShortCode(shortCode);

  if (!urlStats) {
    return res.status(404).json({ error: 'Short URL not found' });
  }

  res.json({
    success: true,
    data: urlStats
  });
});

// Get all stats summary
app.get('/api/stats', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      summary: stats.getSummary(),
      topUrls: stats.getTopUrls(10),
      recentUrls: stats.getRecentUrls(10)
    }
  });
});

// Get all URLs
app.get('/api/urls', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: stats.getAllStats()
  });
});

// Delete URL
app.delete('/api/urls/:id', (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const deleted = storage.delete(id);

  if (!deleted) {
    return res.status(404).json({ error: 'URL not found' });
  }

  res.json({ success: true, message: 'URL deleted successfully' });
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`URL Shortener running on ${BASE_URL}`);
  console.log(`File storage: ${USE_FILE_STORAGE ? STORAGE_PATH : 'Memory'}`);
});

export default app;
