# User Data API - Backend

A highly efficient Express.js API with advanced caching strategies, rate limiting, and asynchronous processing to handle high traffic and improve performance.

## Quick Start

```bash
pnpm install
pnpm dev
```

The API will be available at `http://localhost:3000`.

## API Endpoints

### GET /users/:id

Retrieve user data by ID with caching.

**Response (cached):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "_cached": true,
  "_responseTime": 2
}
```

**Response (from database):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "_cached": false,
  "_responseTime": 205
}
```

**Error Responses:**
- `400`: Invalid user ID
- `404`: User not found
- `429`: Rate limit exceeded
- `500`: Internal server error

### POST /users

Create a new user.

**Request Body:**
```json
{
  "name": "New User",
  "email": "newuser@example.com"
}
```

**Response:**
```json
{
  "id": 6,
  "name": "New User",
  "email": "newuser@example.com",
  "message": "User created successfully"
}
```

### GET /cache/status

Get cache statistics and performance metrics.

**Response:**
```json
{
  "cache": {
    "size": 3,
    "maxSize": 1000,
    "ttl": 60000
  },
  "statistics": {
    "hits": 45,
    "misses": 12,
    "totalRequests": 57,
    "hitRate": "78.95%"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### DELETE /cache

Clear the entire cache.

**Response:**
```json
{
  "message": "Cache cleared successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600
}
```

## Testing

### Using Postman or cURL

1. **Get a user (first request - cache miss):**
```bash
curl http://localhost:3000/users/1
```

2. **Get the same user (second request - cache hit):**
```bash
curl http://localhost:3000/users/1
```

Notice the `_responseTime` difference and `_cached` flag.

3. **Test rate limiting:**
```bash
# Make 11 rapid requests
for i in {1..11}; do curl http://localhost:3000/users/1; done
```

The 11th request should return `429 Too Many Requests`.

4. **Test concurrent requests:**
```bash
# Make 5 simultaneous requests for the same user
for i in {1..5}; do curl http://localhost:3000/users/1 & done; wait
```

5. **Create a new user:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'
```

6. **Get cache status:**
```bash
curl http://localhost:3000/cache/status
```

7. **Clear cache:**
```bash
curl -X DELETE http://localhost:3000/cache
```

## Project Structure

```
backend/
├── src/
│   ├── cache/
│   │   └── LRUCache.ts          # LRU cache implementation
│   ├── middleware/
│   │   └── rateLimiter.ts       # Rate limiting middleware
│   ├── queue/
│   │   └── RequestQueue.ts      # Async request queue
│   ├── routes/
│   │   ├── users.ts             # User endpoints
│   │   └── cache.ts             # Cache management endpoints
│   ├── types.ts                 # TypeScript type definitions
│   ├── mockData.ts              # Mock user data
│   └── index.ts                 # Server entry point
├── package.json
├── tsconfig.json
└── .eslintrc.json
```

