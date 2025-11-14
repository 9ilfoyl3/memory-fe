# API Client Documentation

This directory contains the API client for communicating with the backend.

## Usage Examples

### Fetching Photos

```typescript
import { photosApi } from '@/lib/api/photos';

// Get first page of photos
const response = await photosApi.getPhotos({ page: 1, limit: 20 });
console.log(response.data); // Array of photos
console.log(response.meta); // Pagination metadata

// Get photos sorted by date taken
const sortedPhotos = await photosApi.getPhotos({
  page: 1,
  limit: 20,
  sortBy: 'dateTaken',
  order: 'DESC'
});
```

### Getting a Single Photo

```typescript
import { photosApi } from '@/lib/api/photos';

const photo = await photosApi.getPhotoById('photo-uuid');
console.log(photo.exif); // EXIF data
console.log(photo.isLivePhoto); // Live photo status
```

### Uploading Photos

```typescript
import { photosApi } from '@/lib/api/photos';

// Single upload
const file = event.target.files[0];
const result = await photosApi.uploadPhoto(file, 'My Photo', 'Description');

// Batch upload
const files = Array.from(event.target.files);
const results = await photosApi.uploadPhotos(files);
```

### Deleting Photos

```typescript
import { photosApi } from '@/lib/api/photos';

await photosApi.deletePhoto('photo-uuid');
```

### Error Handling

```typescript
import { photosApi, getErrorMessage, isApiError } from '@/lib/api/photos';

try {
  const photo = await photosApi.getPhotoById('invalid-id');
} catch (error) {
  if (isApiError(error)) {
    console.error('API Error:', error.response?.data);
  }
  
  const message = getErrorMessage(error);
  console.error(message);
}
```

## Configuration

The API base URL can be configured via environment variable:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

If not set, it defaults to `http://localhost:3001/api`.

## Features

- ✅ Type-safe API calls with TypeScript
- ✅ Request/response interceptors for logging and error handling
- ✅ Automatic error handling with detailed logging
- ✅ Upload progress tracking
- ✅ Configurable timeouts
- ✅ Support for authentication tokens (commented out, ready to enable)
- ✅ Helper functions for error handling
