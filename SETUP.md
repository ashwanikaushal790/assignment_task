# Setup Instructions

## Prerequisites

- **Node.js**: >= 18.0.0
- **pnpm**: >= 8.0.0

Install pnpm if you don't have it:
```bash
npm install -g pnpm
```

## Installation

### Option 1: Install Both Projects

From the root directory:
```bash
pnpm install
cd frontend && pnpm install && cd ..
cd backend && pnpm install && cd ..
```

### Option 2: Install Separately

**Frontend:**
```bash
cd frontend
pnpm install
```

**Backend:**
```bash
cd backend
pnpm install
```

## Running the Projects

### Frontend

```bash
cd frontend
pnpm dev
```

The frontend will start at `http://localhost:5173` (or the port shown in terminal).

### Backend

```bash
cd backend
pnpm dev
```

The backend API will start at `http://localhost:3000`.

## Testing

### Frontend Testing

1. Open `http://localhost:5173` in your browser
2. Click on available seats (blue circles) to select them
3. Use arrow keys to navigate between seats
4. Press Enter or Space to select a seat
5. Check the selection summary on the right
6. Refresh the page - your selection should persist

### Backend Testing

Use Postman, cURL, or any HTTP client:

1. **Get a user (first request - cache miss):**
```bash
curl http://localhost:3000/users/1
```

2. **Get the same user again (cache hit - faster):**
```bash
curl http://localhost:3000/users/1
```

3. **Test rate limiting (make 11 rapid requests):**
```bash
for i in {1..11}; do curl http://localhost:3000/users/1; done
```

4. **Get cache status:**
```bash
curl http://localhost:3000/cache/status
```

5. **Create a new user:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'
```

6. **Clear cache:**
```bash
curl -X DELETE http://localhost:3000/cache
```

## Project Structure

```
Assignment Task/
├── frontend/              # React + TypeScript seating map
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── hooks/        # Custom React hooks
│   │   └── types.ts      # TypeScript types
│   ├── public/
│   │   └── venue.json    # Venue data
│   └── package.json
├── backend/               # Express.js API
│   ├── src/
│   │   ├── cache/        # LRU cache implementation
│   │   ├── middleware/   # Rate limiting middleware
│   │   ├── queue/        # Request queue
│   │   └── routes/       # API routes
│   └── package.json
└── README.md
```

## Troubleshooting

### Port Already in Use

If port 5173 (frontend) or 3000 (backend) is already in use:

**Frontend:** Edit `frontend/vite.config.ts` and change the port
**Backend:** Set `PORT` environment variable: `PORT=3001 pnpm dev`

### pnpm Not Found

Install pnpm globally:
```bash
npm install -g pnpm
```

### TypeScript Errors

Make sure you've installed all dependencies:
```bash
cd frontend && pnpm install
cd ../backend && pnpm install
```

### Cache Not Working

The cache has a 60-second TTL. Wait for it to expire or clear it manually:
```bash
curl -X DELETE http://localhost:3000/cache
```

## Next Steps

- Read `frontend/README.md` for frontend details
- Read `backend/README.md` for backend details

