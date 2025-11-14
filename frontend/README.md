# Photo Gallery Frontend

Modern photo gallery frontend built with Next.js 14, TypeScript, and Tailwind CSS.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Animation**: Framer Motion
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Data Fetching & Caching**: SWR + Axios Cache Interceptor

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
├── components/             # React components
│   ├── ui/                # shadcn/ui components
│   ├── gallery/           # Gallery components
│   ├── detail/            # Detail page components
│   └── shared/            # Shared components
├── lib/                   # Utilities and helpers
│   ├── api/              # API client
│   ├── hooks/            # Custom hooks
│   ├── store/            # State management
│   └── utils/            # Utility functions
├── types/                 # TypeScript type definitions
└── public/               # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Features

- Responsive waterfall layout
- Infinite scroll
- Photo detail view with EXIF data
- Live photo support
- Smooth page transitions
- Image lazy loading
- **API response caching** with stale-while-revalidate strategy

## Caching Implementation

The application implements a two-layer caching strategy for optimal performance:

### 1. Axios Cache Interceptor (HTTP-level)
- Caches GET requests in browser sessionStorage
- 5-minute TTL for photo lists, 10-minute TTL for photo details
- Supports ETag and Last-Modified headers for conditional requests
- Returns stale cache if network request fails

### 2. SWR (React hooks-level)
- Stale-while-revalidate strategy
- Automatic request deduplication
- Background revalidation
- Error retry with exponential backoff
- Optimistic UI updates

### Usage

```typescript
import { usePhotos, usePhoto, useInfinitePhotos } from '@/lib/hooks/usePhotos';

// Fetch photos with caching
const { photos, isLoading } = usePhotos({ page: 1, limit: 20 });

// Fetch single photo with caching
const { photo } = usePhoto('photo-id');

// Infinite scroll with caching
const { photos, loadMore, hasMore } = useInfinitePhotos();
```

See `lib/hooks/CACHING_HOOKS.md` for detailed documentation.
