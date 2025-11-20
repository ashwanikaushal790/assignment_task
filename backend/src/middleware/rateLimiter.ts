/**
 * Advanced Rate Limiting Middleware
 * 
 * Implements:
 * - Sliding window rate limiting (10 requests per minute)
 * - Burst capacity (5 requests in 10-second window)
 * - Per-IP tracking
 */

import { Request, Response, NextFunction } from 'express';
import { RateLimitInfo, RateLimitConfig } from '../types';

interface RateLimitStore {
  [ip: string]: RateLimitInfo;
}

export class RateLimiter {
  private store: RateLimitStore;
  private config: RateLimitConfig;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(config: RateLimitConfig) {
    this.store = {};
    this.config = config;
    this.startCleanupTask();
  }

  /**
   * Middleware function to check rate limits
   */
  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const now = Date.now();

      // Initialize or get existing rate limit info for this IP
      if (!this.store[ip]) {
        this.store[ip] = {
          count: 0,
          resetTime: now + this.config.windowMs,
          burstCount: 0,
          burstResetTime: now + this.config.burstWindowMs,
        };
      }

      const limitInfo = this.store[ip];

      // Check burst limit (5 requests in 10 seconds)
      if (now < limitInfo.burstResetTime) {
        if (limitInfo.burstCount >= this.config.burstSize) {
          return this.sendRateLimitError(
            res,
            limitInfo.burstResetTime,
            'Burst limit exceeded'
          );
        }
        limitInfo.burstCount++;
      } else {
        // Reset burst window
        limitInfo.burstCount = 1;
        limitInfo.burstResetTime = now + this.config.burstWindowMs;
      }

      // Check main rate limit (10 requests per minute)
      if (now < limitInfo.resetTime) {
        if (limitInfo.count >= this.config.maxRequests) {
          return this.sendRateLimitError(
            res,
            limitInfo.resetTime,
            'Rate limit exceeded'
          );
        }
        limitInfo.count++;
      } else {
        // Reset main window
        limitInfo.count = 1;
        limitInfo.resetTime = now + this.config.windowMs;
      }

      // Add rate limit headers
      res.setHeader('X-RateLimit-Limit', this.config.maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, this.config.maxRequests - limitInfo.count).toString());
      res.setHeader('X-RateLimit-Reset', new Date(limitInfo.resetTime).toISOString());

      next();
    };
  }

  /**
   * Send rate limit error response
   */
  private sendRateLimitError(res: Response, resetTime: number, message: string): void {
    const retryAfter = Math.ceil((resetTime - Date.now()) / 1000);
    res.status(429).json({
      error: 'Too Many Requests',
      message: `${message}. Please try again after ${retryAfter} seconds.`,
      retryAfter,
    });
  }

  /**
   * Start background task to clean up old entries
   */
  private startCleanupTask(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      const keys = Object.keys(this.store);

      for (const key of keys) {
        const info = this.store[key];
        // Remove entries that are older than both windows
        if (now > info.resetTime && now > info.burstResetTime) {
          delete this.store[key];
        }
      }
    }, 60000); // Run every minute
  }

  /**
   * Stop the cleanup task
   */
  stopCleanupTask(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

