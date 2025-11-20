/**
 * Request Queue for Asynchronous Processing
 * 
 * Features:
 * - Handles concurrent requests for the same user ID efficiently
 * - If one request is fetching data, subsequent requests wait
 * - Processes queue items sequentially to avoid database overload
 */

import { User } from '../types';
import { QueueItem } from '../types';
import { simulateDatabaseCall } from '../mockData';

export class RequestQueue {
  private queue: QueueItem[];
  private processing: Set<number>; // Set of user IDs currently being processed
  private pendingRequests: Map<number, QueueItem[]>; // Map of userId -> pending requests

  constructor() {
    this.queue = [];
    this.processing = new Set();
    this.pendingRequests = new Map();
  }

  /**
   * Add a request to the queue
   * If the same user ID is already being processed, wait for that to complete
   */
  async enqueue(userId: number): Promise<User> {
    return new Promise((resolve, reject) => {
      // If this user is already being processed, add to pending requests
      if (this.processing.has(userId)) {
        const pending = this.pendingRequests.get(userId) || [];
        pending.push({
          userId,
          resolve,
          reject,
          timestamp: Date.now(),
        });
        this.pendingRequests.set(userId, pending);
        return;
      }

      // Add to main queue
      const item: QueueItem = {
        userId,
        resolve,
        reject,
        timestamp: Date.now(),
      };

      this.queue.push(item);
      this.processQueue();
    });
  }

  /**
   * Process the queue sequentially
   */
  private async processQueue(): Promise<void> {
    // If already processing or queue is empty, return
    if (this.processing.size > 0 || this.queue.length === 0) {
      return;
    }

    // Process items one at a time
    while (this.queue.length > 0) {
      const item = this.queue.shift();
      if (!item) break;

      const { userId, resolve, reject } = item;

      // Mark as processing
      this.processing.add(userId);

      try {
        // Simulate database call
        const user = await simulateDatabaseCall(userId);

        // Resolve the original request
        resolve(user);

        // Resolve all pending requests for the same user ID
        const pending = this.pendingRequests.get(userId) || [];
        for (const pendingItem of pending) {
          pendingItem.resolve(user);
        }
        this.pendingRequests.delete(userId);
      } catch (error) {
        // Reject the original request
        reject(error instanceof Error ? error : new Error('Unknown error'));

        // Reject all pending requests for the same user ID
        const pending = this.pendingRequests.get(userId) || [];
        for (const pendingItem of pending) {
          pendingItem.reject(error instanceof Error ? error : new Error('Unknown error'));
        }
        this.pendingRequests.delete(userId);
      } finally {
        // Remove from processing set
        this.processing.delete(userId);
      }
    }
  }

  /**
   * Get current queue size
   */
  getQueueSize(): number {
    return this.queue.length;
  }

  /**
   * Get number of items currently being processed
   */
  getProcessingCount(): number {
    return this.processing.size;
  }
}

