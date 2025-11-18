# Photo Gallery Frontend

Modern, responsive photo gallery frontend built with Next.js 14 (App Router), TypeScript, and Tailwind CSS. Features waterfall layout, smooth animations, EXIF data display, and live photo support.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [Features](#features)
- [Architecture](#architecture)
- [Performance Optimizations](#performance-optimizations)
- [Testing](#testing)
- [Documentation](#documentation)

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Data Fetching & Caching**: [SWR](https://swr.vercel.app/) + Axios Cache Interceptor
- **Testing**: [Jest](https://jestjs.io/), [React Testing Library](https://testing-library.com/)

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher (or yarn/pnpm)
- **Backend API**: Running on `http://localhost:3001` (see backend README)

### Installation

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your configuration:
   ```env
   # API Configuration
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   
   # Optional: Analytics, monitoring, etc.
   # NEXT_PUBLIC_GA_ID=your-ga-id
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

### First Time Setup

After starting the development server:

1. Ensure the backend API is running on `http://localhost:3001`
2. Upload some photos using the backend API or upload interface
3. The gallery will automatically display uploaded photos

## 📁 Project Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Home page (gallery view)
│   ├── photos/[id]/page.tsx     # Photo detail page
│   ├── not-found.tsx            # Custom 404 page
│   └── globals.css              # Global styles
├── components/
│   ├── ui/                      # shadcn/ui base components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── skeleton.tsx
│   ├── gallery/                 # Gallery view components
│   │   ├── WaterfallGrid.tsx   # Waterfall layout grid
│   │   ├── PhotoCard.tsx       # Individual photo card
│   │   └── GalleryInfo.tsx     # Gallery information panel
│   ├── detail/                  # Detail view components
│   │   ├── PhotoViewer.tsx     # Main photo viewer
│   │   ├── ExifPanel.tsx       # EXIF information panel
│   │   ├── ThumbnailStrip.tsx  # Thumbnail navigation
│   │   └── LivePhotoPlayer.tsx # Live photo player
│   ├── shared/                  # Shared components
│   │   ├── Skeleton.tsx        # Loading skeleton
│   │   ├── Spinner.tsx         # Loading spinner
│   │   └── UploadProgress.tsx  # Upload progress indicator
│   └── providers/               # Context providers
│       ├── AnimatePresenceProvider.tsx
│       └── SWRProvider.tsx
├── lib/
│   ├── api/                     # API client
│   │   ├── photos.ts           # Photo API methods
│   │   ├── README.md           # API client documentation
│   │   └── CACHING.md          # Caching strategy docs
│   ├── hooks/                   # Custom React hooks
│   │   ├── usePhotos.ts        # Photo data fetching hooks
│   │   ├── useInfiniteScroll.ts # Infinite scroll hook
│   │   ├── usePhotoTransition.ts # Page transition hook
│   │   ├── useAdjacentPhotoPreload.ts # Preloading hook
│   │   ├── CACHING_HOOKS.md    # Hooks documentation
│   │   └── USAGE_EXAMPLE.tsx   # Usage examples
│   ├── store/                   # Zustand state management
│   │   ├── photoStore.ts       # Photo store
│   │   └── README.md           # Store documentation
│   └── utils/                   # Utility functions
│       ├── image.ts            # Image utilities
│       ├── error-handler.ts    # Error handling
│       ├── IMAGE_OPTIMIZATION.md
│       └── ERROR_HANDLING.md
├── types/
│   └── photo.ts                 # TypeScript type definitions
├── public/
│   └── placeholder.svg          # Placeholder image
├── .env.example                 # Environment variables template
├── .eslintrc.json              # ESLint configuration
├── .prettierrc                 # Prettier configuration
├── jest.config.js              # Jest configuration
├── jest.setup.js               # Jest setup
├── next.config.js              # Next.js configuration
├── tailwind.config.ts          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies and scripts
```

## 📜 Available Scripts

### Development

```bash
# Start development server with hot reload
npm run dev

# Start development server on a different port
PORT=3001 npm run dev
```

### Production

```bash
# Build for production
npm run build

# Start production server
npm run start

# Build and start
npm run build && npm run start
```

### Code Quality

```bash
# Run ESLint
npm run lint

# Fix ESLint issues
npm run lint:fix

# Format code with Prettier
npm run format

# Check code formatting
npm run format:check
```

### Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm run test -- PhotoCard.test.tsx
```

### Type Checking

```bash
# Run TypeScript type checking
npm run type-check
```

## 🔧 Environment Variables

Create a `.env.local` file in the frontend directory:

```env
# Required: Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Optional: Enable debug mode
NEXT_PUBLIC_DEBUG=false

# Optional: Analytics
# NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# Optional: Image optimization
# NEXT_PUBLIC_IMAGE_DOMAINS=your-cdn-domain.com
```

### Environment Variable Reference

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | Yes | - |
| `NEXT_PUBLIC_DEBUG` | Enable debug logging | No | `false` |
| `NEXT_PUBLIC_GA_ID` | Google Analytics ID | No | - |
| `NEXT_PUBLIC_IMAGE_DOMAINS` | Allowed image domains | No | - |

**Note**: Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

## ✨ Features

### Gallery View
- **Waterfall Layout**: Responsive masonry grid with automatic column adjustment
  - Mobile: 1-2 columns
  - Tablet: 2-3 columns
  - Desktop: 3-4 columns
- **Infinite Scroll**: Automatic loading of more photos as you scroll
- **Lazy Loading**: Images load only when visible in viewport
- **Live Photo Indicators**: Visual badges for photos with video components
- **Smooth Animations**: Framer Motion powered transitions

### Photo Detail View
- **High-Resolution Display**: Full-quality image viewing
- **EXIF Information**: Comprehensive metadata display
  - Camera and lens information
  - Shooting parameters (aperture, shutter, ISO, focal length)
  - Date, time, and location
  - File information
- **Live Photo Playback**: Play and loop live photo videos
- **Thumbnail Navigation**: Quick switching between photos
- **Keyboard Controls**: 
  - `←` / `→` : Navigate between photos
  - `Esc` : Close detail view
- **Shared Element Transitions**: Smooth animations between views

### User Experience
- **Responsive Design**: Optimized for all device sizes
- **Error Handling**: Graceful error states with retry options
- **Loading States**: Skeleton screens and loading indicators
- **Accessibility**: Keyboard navigation and ARIA labels
- **Performance**: Optimized images and caching

## 🏗️ Architecture

### Component Architecture

```
┌─────────────────────────────────────┐
│         App Layout (Root)           │
│  - AnimatePresenceProvider          │
│  - SWRProvider                      │
└─────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
┌───────▼──────┐  ┌──────▼────────┐
│  Gallery     │  │  Photo Detail │
│  Page        │  │  Page         │
└──────────────┘  └───────────────┘
        │                 │
   ┌────┴────┐      ┌────┴─────┐
   │         │      │          │
┌──▼──┐  ┌──▼──┐  ┌▼────┐  ┌──▼────┐
│Grid │  │Info │  │Viewer│  │EXIF  │
└─────┘  └─────┘  └──────┘  └───────┘
```

### State Management

- **Zustand Store**: Global state for photos and transitions
- **SWR**: Server state management with caching
- **React State**: Local component state

### Data Flow

```
User Action → Component → Hook (SWR) → API Client (Axios) → Backend
                                ↓
                          Cache Layer
                                ↓
                          Component Update
```

## ⚡ Performance Optimizations

### Image Optimization

1. **Next.js Image Component**
   - Automatic image optimization
   - Responsive images with `srcset`
   - Lazy loading by default
   - Blur placeholder for smooth loading

2. **Multiple Image Sizes**
   - Thumbnail: 400px (gallery view)
   - Medium: 1200px (preview)
   - Large: 2400px (detail view)
   - Original: Full resolution (download)

3. **Preloading Strategy**
   - Adjacent photos preloaded in detail view
   - Link prefetching for navigation
   - Priority loading for above-the-fold images

### Caching Strategy

The application implements a two-layer caching system:

#### 1. HTTP-Level Caching (Axios Interceptor)
- Caches GET requests in browser sessionStorage
- TTL: 5 minutes for lists, 10 minutes for details
- Supports conditional requests (ETag, Last-Modified)
- Stale cache fallback on network errors

#### 2. React-Level Caching (SWR)
- Stale-while-revalidate strategy
- Automatic request deduplication
- Background revalidation
- Error retry with exponential backoff
- Optimistic UI updates

**Usage Example**:
```typescript
import { usePhotos, usePhoto } from '@/lib/hooks/usePhotos';

// Fetch photos with automatic caching
const { photos, isLoading, error } = usePhotos({ page: 1, limit: 20 });

// Fetch single photo with caching
const { photo, isLoading } = usePhoto(photoId);
```

See [`lib/api/CACHING.md`](./lib/api/CACHING.md) for detailed documentation.

### Code Splitting

- Route-based splitting with Next.js App Router
- Dynamic imports for heavy components
- Optimized bundle size with tree shaking

### Performance Metrics

- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Time to Interactive (TTI)**: < 3.5s
- **Cumulative Layout Shift (CLS)**: < 0.1

## 🧪 Testing

### Unit Tests

Run unit tests with Jest and React Testing Library:

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

**Test Coverage**:
- Component rendering tests
- Custom hooks tests
- Utility function tests
- User interaction tests

**Example Test Files**:
- `components/gallery/WaterfallGrid.test.tsx`
- `components/gallery/PhotoCard.test.tsx`
- `components/detail/ExifPanel.test.tsx`
- `lib/hooks/useInfiniteScroll.test.ts`

### Integration Tests

Integration tests are located in the root `tests/e2e` directory using Playwright.

### Writing Tests

```typescript
import { render, screen } from '@testing-library/react';
import PhotoCard from '@/components/gallery/PhotoCard';

describe('PhotoCard', () => {
  it('renders photo with title', () => {
    const photo = {
      id: '1',
      title: 'Test Photo',
      thumbnailUrl: '/test.jpg',
      // ...
    };
    
    render(<PhotoCard photo={photo} onClick={() => {}} />);
    expect(screen.getByAltText('Test Photo')).toBeInTheDocument();
  });
});
```

## 📚 Documentation

### Component Documentation

Each major component includes inline JSDoc comments:

```typescript
/**
 * WaterfallGrid component displays photos in a responsive masonry layout
 * with infinite scroll support.
 * 
 * @param photos - Array of photo objects to display
 * @param onPhotoClick - Callback when a photo is clicked
 * @param onLoadMore - Callback to load more photos
 * @param hasMore - Whether more photos are available
 * @param loading - Loading state indicator
 */
```

### Additional Documentation

- **[API Client](./lib/api/README.md)**: API client usage and configuration
- **[Caching Strategy](./lib/api/CACHING.md)**: Detailed caching implementation
- **[Custom Hooks](./lib/hooks/CACHING_HOOKS.md)**: Hook documentation and examples
- **[Image Optimization](./lib/utils/IMAGE_OPTIMIZATION.md)**: Image optimization guide
- **[Error Handling](./lib/utils/ERROR_HANDLING.md)**: Error handling patterns
- **[State Management](./lib/store/README.md)**: Zustand store documentation
- **[Loading States](./components/shared/LOADING_STATES.md)**: Loading UI patterns

## 🐛 Troubleshooting

### Common Issues

**Issue**: Images not loading
- **Solution**: Check that `NEXT_PUBLIC_API_URL` is correctly set in `.env.local`
- **Solution**: Ensure backend is running and accessible

**Issue**: Infinite scroll not working
- **Solution**: Check browser console for errors
- **Solution**: Verify API pagination is working correctly

**Issue**: Build errors
- **Solution**: Clear `.next` directory: `rm -rf .next`
- **Solution**: Reinstall dependencies: `rm -rf node_modules && npm install`

**Issue**: Type errors
- **Solution**: Run type checking: `npm run type-check`
- **Solution**: Ensure all dependencies are installed

### Debug Mode

Enable debug logging:

```env
NEXT_PUBLIC_DEBUG=true
```

This will log:
- API requests and responses
- Cache hits and misses
- Component lifecycle events

## 🤝 Contributing

1. Follow the existing code style (ESLint + Prettier)
2. Write tests for new features
3. Update documentation as needed
4. Ensure all tests pass before submitting PR

## 📄 License

UNLICENSED
