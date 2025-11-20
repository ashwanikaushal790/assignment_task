/**
 * LRU (Least Recently Used) Cache Implementation
 * 
 * Features:
 * - Automatic expiration after TTL (60 seconds)
 * - LRU eviction when cache is full
 * - Cache statistics tracking
 * - Background cleanup of stale entries
 */

import { User, CacheEntry, CacheStats } from '../types';

export class LRUCache {
  private cache: Map<number, CacheEntry>;
  private readonly maxSize: number;
  private readonly ttl: number; // Time to live in milliseconds
  private stats: CacheStats;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(maxSize: number = 1000, ttl: number = 60000) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttl = ttl; // 60 seconds default
    this.stats = {
      hits: 0,
      misses: 0,
      size: 0,
      totalRequests: 0,
    };

    // Start background cleanup task
    this.startCleanupTask();
  }

  /**
   * Get a user from cache
   * Updates the access order (LRU)
   */
  get(userId: number): User | null {
    this.stats.totalRequests++;

    const entry = this.cache.get(userId);

    if (!entry) {
      this.stats.misses++;
      return null;
    }

    // Check if entry has expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(userId);
      this.stats.misses++;
      this.updateStats();
      return null;
    }

    // Update access order (move to end of Map)
    this.cache.delete(userId);
    this.cache.set(userId, entry);

    this.stats.hits++;
    this.updateStats();
    return entry.data;
  }

  /**
   * Set a user in cache
   * Implements LRU eviction if cache is full
   */
  set(userId: number, user: User): void {
    const now = Date.now();
    const entry: CacheEntry = {
      data: user,
      timestamp: now,
      expiresAt: now + this.ttl,
    };

    // If key already exists, update it
    if (this.cache.has(userId)) {
      this.cache.delete(userId);
      this.cache.set(userId, entry);
      this.updateStats();
      return;
    }

    // If cache is full, evict least recently used (first item in Map)
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(userId, entry);
    this.updateStats();
  }

  /**
   * Check if a user exists in cache (without updating access order)
   */
  has(userId: number): boolean {
    const entry = this.cache.get(userId);
    if (!entry) {
      return false;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(userId);
      this.updateStats();
      return false;
    }

    return true;
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear();
    this.updateStats();
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats };
  }

  /**
   * Update internal stats
   */
  private updateStats(): void {
    this.stats.size = this.cache.size;
  }

  /**
   * Start background task to clean up stale entries
   * Runs every 10 seconds
   */
  private startCleanupTask(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      let cleaned = 0;

      for (const [userId, entry] of this.cache.entries()) {
        if (now > entry.expiresAt) {
          this.cache.delete(userId);
          cleaned++;
        }
      }

      if (cleaned > 0) {
        this.updateStats();
        console.log(`[Cache] Cleaned up ${cleaned} stale entries`);
      }
    }, 10000); // Run every 10 seconds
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

