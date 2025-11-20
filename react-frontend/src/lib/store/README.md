# Zustand Stores

This directory contains the global state management stores using Zustand.

## Stores

### photoStore.ts

Manages the photo gallery state including:
- **photos**: Array of photo objects
- **currentPage**: Current pagination page
- **hasMore**: Whether there are more photos to load
- **transitionSource**: Position and dimensions for shared element animations
- **scrollPosition**: Saved scroll position for navigation preservation

**Actions:**
- `setPhotos(photos)`: Replace the entire photos array
- `addPhotos(photos)`: Append photos for infinite scroll
- `setCurrentPage(page)`: Update current page number
- `setHasMore(hasMore)`: Update whether more photos exist
- `setTransitionSource(source)`: Set transition animation source
- `setScrollPosition(position)`: Save scroll position
- `reset()`: Reset store to initial state

**Usage:**
```typescript
import { usePhotoStore } from '@/lib/store/photoStore';

function MyComponent() {
  const photos = usePhotoStore((state) => state.photos);
  const setPhotos = usePhotoStore((state) => state.setPhotos);
  const scrollPosition = usePhotoStore((state) => state.scrollPosition);
  
  // Use the state and actions...
}
```

### uploadStore.ts

Manages photo upload state including:
- **uploads**: Array of upload items with progress tracking
- **isUploading**: Global uploading state

**Actions:**
- `addUploads(files)`: Add files to upload queue and start uploading
- `updateUpload(id, updates)`: Update an upload item
- `removeUpload(id)`: Remove an upload from queue
- `clearCompleted()`: Clear all completed uploads
- `clearAll()`: Clear all uploads
- `retryUpload(id)`: Retry a failed upload
- `startUpload(id)`: Start uploading a file

**Usage:**
```typescript
import { useUploadStore } from '@/lib/store/uploadStore';

function UploadComponent() {
  const uploads = useUploadStore((state) => state.uploads);
  const addUploads = useUploadStore((state) => state.addUploads);
  
  const handleFileSelect = (files: File[]) => {
    addUploads(files);
  };
  
  // Render upload progress...
}
```

## Features

- **Type-safe**: Full TypeScript support with proper type definitions
- **Reactive**: Components automatically re-render when state changes
- **Performant**: Only re-renders components that use changed state
- **Simple API**: Easy to use with React hooks
- **No boilerplate**: Minimal setup required

## Testing

Run the verification script to test store functionality:

```typescript
import { verifyStores } from '@/lib/store/__verify__';

verifyStores();
```

## Migration Notes

These stores were migrated from the Next.js frontend with the following changes:

1. **photoStore**: Added `scrollPosition` state for preserving scroll position during navigation
2. **uploadStore**: Removed `typeof window !== 'undefined'` check (not needed in pure React)
3. Both stores maintain the same API and functionality as the original implementation

## Requirements

- Requirements 9.1: Continue using Zustand for state management
- Requirements 9.2: Maintain photoStore state and methods
- Requirements 9.3: Maintain uploadStore state and methods
- Requirements 9.4: Manage transition animation source information
- Requirements 9.5: Manage photo list and pagination state
