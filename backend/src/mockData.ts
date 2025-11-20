/**
 * Mock user data for the API
 * In a real application, this would be stored in a database
 */

import { User } from './types';

export const mockUsers: Record<number, User> = {
  1: { id: 1, name: 'John Doe', email: 'john@example.com' },
  2: { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
  3: { id: 3, name: 'Alice Johnson', email: 'alice@example.com' },
  4: { id: 4, name: 'Bob Williams', email: 'bob@example.com' },
  5: { id: 5, name: 'Charlie Brown', email: 'charlie@example.com' },
};

/**
 * Simulates a database call with a 200ms delay
 * @param userId - The ID of the user to fetch
 * @returns Promise that resolves to the user data
 */
export async function simulateDatabaseCall(userId: number): Promise<User> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = mockUsers[userId];
      if (user) {
        resolve(user);
      } else {
        reject(new Error(`User with ID ${userId} not found`));
      }
    }, 200);
  });
}

/**
 * Add a new user to the mock data
 * @param user - The user object to add
 */
export function addUserToMockData(user: User): void {
  mockUsers[user.id] = user;
}

