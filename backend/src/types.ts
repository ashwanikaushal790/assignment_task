/**
 * Type definitions for the User Data API
 */

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface CacheEntry {
  data: User;
  timestamp: number;
  expiresAt: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  totalRequests: number;
}

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  burstSize: number;
  burstWindowMs: number;
}

export interface RateLimitInfo {
  count: number;
  resetTime: number;
  burstCount: number;
  burstResetTime: number;
}

export interface QueueItem {
  userId: number;
  resolve: (value: User) => void;
  reject: (error: Error) => void;
  timestamp: number;
}

