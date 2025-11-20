# Interactive Event Seating Map - Frontend

A React + TypeScript application that renders an interactive seating map for events, allowing users to select up to 8 seats with full keyboard and mouse support.

## Quick Start

```bash
pnpm install
pnpm dev
```

The application will be available at `http://localhost:5173` (or the port shown in terminal).

## Features

✅ Load and render venue data from `public/venue.json`  
✅ Clickable seats with visual feedback  
✅ Keyboard navigation (arrow keys, Enter/Space)  
✅ Select up to 8 seats with live counter  
✅ Seat details display on click/focus  
✅ Selection summary with subtotal calculation  
✅ localStorage persistence  
✅ Full accessibility support  
✅ Responsive design (desktop + mobile)

## Project Structure

```
frontend/
├── public/
│   └── venue.json
├── src/
│   ├── components/
│   │   ├── SeatingMap.tsx
│   │   ├── Seat.tsx
│   │   ├── SelectionSummary.tsx
│   │   └── SeatDetails.tsx
│   ├── hooks/
│   │   └── useSeatSelection.ts
│   ├── types.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── tsconfig.json
└── vite.config.ts
```

