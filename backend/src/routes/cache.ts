/**
 * Cache management routes
 */

import { Router, Request, Response } from 'express';
import { LRUCache } from '../cache/LRUCache';

const router: Router = Router();

// Cache instance (in a real app, this would be injected)
let cache: LRUCache;

/**
 * Initialize cache instance
 */
export function initializeCacheRoutes(cacheInstance: LRUCache): void {
  cache = cacheInstance;
}

/**
 * DELETE /cache
 * Clear the entire cache
 */
router.delete('/', (_req: Request, res: Response) => {
  try {
    cache.clear();
    res.json({
      message: 'Cache cleared successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[Error] Clearing cache:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to clear cache',
    });
  }
});

/**
 * GET /cache-status
 * Get cache statistics and performance metrics
 */
router.get('/status', (_req: Request, res: Response) => {
  try {
    const stats = cache.getStats();
    const hitRate = stats.totalRequests > 0 
      ? ((stats.hits / stats.totalRequests) * 100).toFixed(2) 
      : '0.00';

    res.json({
      cache: {
        size: stats.size,
        maxSize: 1000, // Default max size
        ttl: 60000, // 60 seconds
      },
      statistics: {
        hits: stats.hits,
        misses: stats.misses,
        totalRequests: stats.totalRequests,
        hitRate: `${hitRate}%`,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[Error] Getting cache status:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get cache status',
    });
  }
});

export default router;

