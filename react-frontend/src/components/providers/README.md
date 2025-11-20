# Providers

This directory contains React context providers that wrap the application to provide global functionality.

## Components

### SWRProvider

Configures SWR (stale-while-revalidate) for data fetching and caching throughout the application.

**Features:**
- Automatic request deduplication
- Smart revalidation strategies
- Error retry with exponential backoff
- Keep previous data while revalidating
- Development mode logging

**Configuration:**
- `revalidateOnFocus: false` - Don't revalidate when window regains focus
- `revalidateOnReconnect: true` - Revalidate when network reconnects
- `dedupingInterval: 2000ms` - Dedupe requests within 2 seconds
- `errorRetryCount: 3` - Retry failed requests 3 times
- `errorRetryInterval: 5000ms` - Wait 5 seconds between retries

**Usage:**
```tsx
import { SWRProvider } from '@/components/providers';

function App() {
  return (
    <SWRProvider>
      <YourApp />
    </SWRProvider>
  );
}
```

### AnimationProvider

Wraps the application with Framer Motion's AnimatePresence to enable page transition animations.

**Features:**
- Shared element transitions using layoutId
- Wait mode for smooth exit/enter animations
- Location-based animation keys for React Router

**Configuration:**
- `mode="wait"` - Wait for exit animations before entering
- `initial={false}` - Disable initial animation on mount
- Uses `location.pathname` as key for proper route transitions

**Usage:**
```tsx
import { AnimationProvider } from '@/components/providers';
import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <AnimationProvider>
      <Routes>
        <Route path="/" element={<GalleryPage />} />
        <Route path="/photos/:id" element={<PhotoDetailPage />} />
      </Routes>
    </AnimationProvider>
  );
}
```

## Integration

Both providers should be used together in the App component:

```tsx
import { BrowserRouter } from 'react-router-dom';
import { SWRProvider, AnimationProvider } from '@/components/providers';

function App() {
  return (
    <BrowserRouter>
      <SWRProvider>
        <AnimationProvider>
          <Routes>
            {/* Your routes */}
          </Routes>
        </AnimationProvider>
      </SWRProvider>
    </BrowserRouter>
  );
}
```

## Requirements

- **SWRProvider**: Requirement 10.3 - Configure SWR caching strategy
- **AnimationProvider**: Requirements 3.5, 4.1-4.5, 5.1-5.5 - Page and element transitions

## Dependencies

- `swr` - Data fetching library
- `framer-motion` - Animation library
- `react-router-dom` - Routing library
