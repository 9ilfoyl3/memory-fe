# Photo Caching Hooks

Custom React hooks for fetching photo data with built-in caching using SWR.

## Available Hooks

### `usePhotos(params?, config?)`

Fetches paginated photos with caching.

**Parameters:**
- `params` (optional): Query parameters (page, limit, sortBy, order)
- `config` (optional): SWR configuration overrides

**Returns:**
- `photos`: Array of photos
- `meta`: Pagination metadata
- `isLoading`: Loading state
- `isError`: Error state
- `error`: Error object
- `mutate`: Function to manually revalidate

**Example:**
```typescript
const { photos, meta, isLoading } = usePhotos({ 
  page: 1, 
  limit: 20,
  sortBy: 'createdAt',
  order: 'DESC'
});
```

### `usePhoto(id, config?)`

Fetches a single photo by ID with caching.

**Parameters:**
- `id`: Photo ID (or null to skip fetching)
- `config` (optional): SWR configuration overrides

**Returns:**
- `photo`: Photo object
- `isLoading`: Loading state
- `isError`: Error state
- `error`: Error object
- `mutate`: Function to manually revalidate

**Example:**
```typescript
const { photo, isLoading } = usePhoto('photo-id-123');
```

### `useInfinitePhotos(params?, config?)`

Implements infinite scroll with automatic pagination.

**Parameters:**
- `params` (optional): Base query parameters (sortBy, order)
- `config` (optional): SWR infinite configuration overrides

**Returns:**
- `photos`: Flattened array of all loaded photos
- `meta`: Pagination metadata from first page
- `isLoading`: Initial loading state
- `isLoadingMore`: Loading more pages state
- `isValidating`: Revalidating state
- `isError`: Error state
- `error`: Error object
- `hasMore`: Whether more pages are available
- `loadMore`: Function to load next page
- `refresh`: Function to refresh all data
- `size`: Current number of pages loaded

**Example:**
```typescript
const { photos, loadMore, hasMore, isLoadingMore } = useInfinitePhotos({
  sortBy: 'createdAt',
  order: 'DESC'
});

// In your scroll handler
if (hasMore && !isLoadingMore) {
  loadMore();
}
```

### `usePrefetchPhotos(params?)` & `usePrefetchPhoto(id)`

Prefetch data without rendering. Useful for preloading before navigation.

**Example:**
```typescript
// Prefetch next page
usePrefetchPhotos({ page: 2, limit: 20 });

// Prefetch photo detail
usePrefetchPhoto('photo-id-123');
```

## Cache Configuration

All hooks use the following default cache settings:
- **Revalidate on Focus**: Disabled
- **Revalidate on Reconnect**: Enabled
- **Deduplication Interval**: 2 seconds
- **Error Retry**: 3 attempts, 5 seconds apart
- **Focus Throttle**: 5 seconds

You can override these settings per hook using the `config` parameter.
