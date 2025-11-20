# React Frontend - Photo Gallery

This is the React + Vite frontend for the Photo Gallery application, migrated from Next.js.

## Tech Stack

- **React 18+** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations (to be added)

## Project Structure

```
src/
├── pages/          # Page components
├── components/     # React components
│   ├── ui/        # shadcn/ui components
│   ├── gallery/   # Gallery-related components
│   ├── detail/    # Detail page components
│   ├── shared/    # Shared components
│   └── providers/ # Context providers
├── lib/           # Utilities and libraries
│   ├── api/       # API client
│   ├── hooks/     # Custom hooks
│   ├── store/     # State management (Zustand)
│   └── utils/     # Utility functions
├── types/         # TypeScript type definitions
└── styles/        # Global styles
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The dev server will start at `http://localhost:3000` and proxy API requests to `http://localhost:3001`.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Environment Variables

Copy `.env.example` to `.env.development` or `.env.production` and configure:

- `VITE_API_URL` - Backend API URL
- `VITE_APP_TITLE` - Application title

## Configuration

### Path Aliases

The `@/` alias points to the `src/` directory:

```typescript
import { Button } from '@/components/ui/button'
```

### API Proxy

Development server proxies `/api` requests to the backend at `http://localhost:3001`.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions including:

- Docker deployment (recommended)
- Traditional Nginx deployment
- Cloud platform deployment (Vercel, Netlify, AWS)
- Environment configuration
- Performance optimization
- Monitoring and troubleshooting

### Quick Docker Deployment

```bash
# Build and run with Docker
docker build -t photo-gallery-frontend .
docker run -d -p 3000:80 photo-gallery-frontend

# Or use Docker Compose
docker-compose up -d
```

## Testing

### Unit Tests

```bash
npm run test
```

### E2E Tests

```bash
npm run test:e2e
```

## Next Steps

Follow the implementation tasks in `.kiro/specs/react-migration/tasks.md` to complete the migration.
