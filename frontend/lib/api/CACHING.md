# API Response Caching

This document describes the caching implementation for the Photo Gallery API.

## Overview

The application implements a two-layer caching strategy:

1. **Axios Cache Interceptor** - HTTP-level caching
2. **SWR (stale-while-revalidate)** - React hooks-based caching

## Axios Cache Interceptor

### Configuration

- **TTL**: 5 minutes for photo lists, 10 minutes for photo details
- **Storage**: Browser sessionStorage
- **Methods**: Only GET requests are cached
- **Strategy**: Stale-while-revalidate with ETag support

### Features

- Automatic cache invalidation after TTL
- Conditional requests using ETag and Last-Modified headers
- Returns stale cache if request fails
- Only caches successful responses (2xx status codes)

## SWR Configuration

### Global Settings

- **Revalidate on Focus**: Disabled
- **Revalidate on Reconnect**: Enabled
- **Deduplication**: 2 seconds
- **Error Retry**: 3 attempts with 5-second intervals
- **Keep Previous Data**: Enabled during revalidation

### Custom Hooks

#### `usePhotos(params, config)`
Fetches paginated photos with caching.

#### `usePhoto(id, config)`
Fetches a single photo by ID with caching.

#### `useInfinitePhotos(params, config)`
Implements infinite scroll with automatic pagination and caching.

#### `usePrefetchPhotos(params)` & `usePrefetchPhoto(id)`
Prefetch data for better performance before navigation.

## Usage Examples

### Basic Photo List with Caching

```typescript
import { usePhotos } from '@/lib/hooks/usePhotos';

function PhotoList() {
  const { photos, isLoading, error } = usePhotos({ page: 1, limit: 20 });
  
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading photos</div>;
  
  return <div>{/* Render photos */}</div>;
}
```

### Infinite Scroll with Caching

```typescript
import { useInfinitePhotos } from '@/lib/hooks/usePhotos';

function InfinitePhotoList() {
  const { photos, loadMore, hasMore, isLoadingMore } = useInfinitePhotos();
  
  return (
    <div>
      {photos.map(photo => <PhotoCard key={photo.id} photo={photo} />)}
      {hasMore && <button onClick={loadMore}>Load More</button>}
    </div>
  );
}
```

### Single Photo with Caching

```typescript
import { usePhoto } from '@/lib/hooks/usePhotos';

function PhotoDetail({ id }: { id: string }) {
  const { photo, isLoading } = usePhoto(id);
  
  if (isLoading) return <div>Loading...</div>;
  
  return <div>{/* Render photo details */}</div>;
}
```

## Benefits

- **Reduced Network Requests**: Cached responses avoid redundant API calls
- **Faster Page Loads**: Instant data display from cache
- **Better UX**: Stale data shown while revalidating in background
- **Offline Support**: Stale cache returned if network fails
- **Automatic Deduplication**: Multiple components requesting same data share one request
