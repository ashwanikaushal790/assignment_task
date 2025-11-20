/**
 * User routes for the API
 */

import { Router, Request, Response } from 'express';
import { User } from '../types';
import { LRUCache } from '../cache/LRUCache';
import { RequestQueue } from '../queue/RequestQueue';
import { mockUsers, addUserToMockData } from '../mockData';

const router: Router = Router();

// Initialize cache and queue (in a real app, these would be injected)
let cache: LRUCache;
let queue: RequestQueue;

/**
 * Initialize cache and queue instances
 * This would typically be done via dependency injection
 */
export function initializeUserRoutes(cacheInstance: LRUCache, queueInstance: RequestQueue): void {
  cache = cacheInstance;
  queue = queueInstance;
}

/**
 * GET /users/:id
 * Retrieve user data by ID with caching and async processing
 */
router.get('/:id', async (req: Request, res: Response) => {
  const startTime = Date.now();
  const userId = parseInt(req.params.id, 10);

  // Validate user ID
  if (isNaN(userId)) {
    return res.status(400).json({
      error: 'Invalid User ID',
      message: 'User ID must be a valid number',
    });
  }

  try {
    // Check cache first
    const cachedUser = cache.get(userId);
    if (cachedUser) {
      const responseTime = Date.now() - startTime;
      console.log(`[Cache Hit] User ${userId} - ${responseTime}ms`);
      return res.json({
        ...cachedUser,
        _cached: true,
        _responseTime: responseTime,
      });
    }

    // If not in cache, check if user exists in mock data
    if (!mockUsers[userId]) {
      return res.status(404).json({
        error: 'User Not Found',
        message: `User with ID ${userId} does not exist`,
      });
    }

    // Use queue for async processing
    console.log(`[Cache Miss] User ${userId} - fetching from database`);
    const user = await queue.enqueue(userId);

    // Cache the result (only if not already cached by another concurrent request)
    if (!cache.has(userId)) {
      cache.set(userId, user);
    }

    const responseTime = Date.now() - startTime;
    console.log(`[Database] User ${userId} - ${responseTime}ms`);

    return res.json({
      ...user,
      _cached: false,
      _responseTime: responseTime,
    });
  } catch (error) {
    console.error(`[Error] User ${userId}:`, error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    });
  }
});

/**
 * POST /users
 * Create a new user and add to mock data
 */
router.post('/', async (req: Request, res: Response) => {
  const { name, email } = req.body;

  // Validate input
  if (!name || !email) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Name and email are required',
    });
  }

  // Validate email format (basic)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Invalid email format',
    });
  }

  try {
    // Generate new user ID (in real app, this would be done by database)
    const newId = Math.max(...Object.keys(mockUsers).map(Number)) + 1;

    const newUser: User = {
      id: newId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
    };

    // Add to mock data
    addUserToMockData(newUser);

    // Cache the new user
    cache.set(newId, newUser);

    return res.status(201).json({
      ...newUser,
      message: 'User created successfully',
    });
  } catch (error) {
    console.error('[Error] Creating user:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Failed to create user',
    });
  }
});

export default router;

