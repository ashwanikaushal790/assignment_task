/**
 * Express.js API Server with Advanced Caching, Rate Limiting, and Async Processing
 * 
 * Features:
 * - LRU cache with 60-second TTL
 * - Advanced rate limiting (10/min + burst protection)
 * - Asynchronous request queue
 * - Concurrent request handling
 */

import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { LRUCache } from './cache/LRUCache';
import { RateLimiter } from './middleware/rateLimiter';
import { RequestQueue } from './queue/RequestQueue';
import userRoutes from './routes/users';
import cacheRoutes from './routes/cache';
import { initializeUserRoutes } from './routes/users';
import { initializeCacheRoutes } from './routes/cache';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Initialize cache and queue
const cache = new LRUCache(1000, 60000); // Max 1000 entries, 60s TTL
const queue = new RequestQueue();

// Initialize rate limiter
const rateLimiter = new RateLimiter({
  maxRequests: 10, // 10 requests per minute
  windowMs: 60000, // 1 minute
  burstSize: 5, // 5 requests
  burstWindowMs: 10000, // 10 seconds
});

// Initialize routes with dependencies
initializeUserRoutes(cache, queue);
initializeCacheRoutes(cache);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Trust proxy for accurate IP addresses (important for rate limiting)
app.set('trust proxy', 1);

// Request logging middleware
app.use((req: Request, res: Response, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// Apply rate limiting to all routes
app.use(rateLimiter.middleware());

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
app.use('/users', userRoutes);
app.use('/cache', cacheRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error('[Error]', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Cache initialized with 60s TTL`);
  console.log(`🚦 Rate limiting: 10 req/min, burst: 5 req/10s`);
  console.log(`📝 API Endpoints:`);
  console.log(`   GET  /health - Health check`);
  console.log(`   GET  /users/:id - Get user by ID`);
  console.log(`   POST /users - Create new user`);
  console.log(`   GET  /cache/status - Get cache statistics`);
  console.log(`   DELETE /cache - Clear cache`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  cache.stopCleanupTask();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  cache.stopCleanupTask();
  process.exit(0);
});

