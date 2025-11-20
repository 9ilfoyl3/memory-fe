# API Client

This directory contains the API client for communicating with the backend NestJS API.

## Migration from Next.js

The API client has been migrated from the Next.js frontend with the following changes:

### Changes Made

1. **Environment Variables**: Updated from Next.js to Vite format
   - `process.env.NEXT_PUBLIC_API_URL` → `import.meta.env.VITE_API_URL`

2. **Development Mode Check**: Updated to use Vite's environment
   - `process.env.NODE_ENV === 'development'` → `import.meta.env.DEV`

3. **SSR Check Removed**: Removed the SSR check for sessionStorage
   - Before: `typeof window !== 'undefined' ? buildWebStorage(...) : undefined`
   - After: `buildWebStorage(sessionStorage, 'axios-cache:')`
   - Reason: React app runs only in the browser, no SSR

4. **Type Imports**: Fixed to use inline type imports for TypeScript strict mode
   - `import { AxiosInstance }` → `import { type AxiosInstance }`

## Usage

```typescript
import { photosApi } from '@/lib/api/photos';

// Get paginated photos
const photos = await photosApi.getPhotos({ page: 1, limit: 20 });

// Get single photo
const photo = await photosApi.getPhotoById('photo-id');

// Upload photo
const result = await photosApi.uploadPhoto(file, 'Title', 'Description');

// Upload multiple photos
const results = await photosApi.uploadPhotos([file1, file2]);

// Delete photo
await photosApi.deletePhoto('photo-id');
```

## Features

- **Caching**: Uses axios-cache-interceptor with 5-minute TTL for GET requests
- **Retry Logic**: Automatically retries failed requests with exponential backoff
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Type Safety**: Full TypeScript support with type definitions
- **Development Logging**: Logs requests and responses in development mode

## Configuration

The API base URL is configured via environment variables:

- Development: `VITE_API_URL` in `.env.development`
- Production: `VITE_API_URL` in `.env.production`

Default: `http://localhost:3001/api`
