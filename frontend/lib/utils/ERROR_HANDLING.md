# Error Handling Guide

This document describes the error handling implementation in the Photo Gallery frontend application.

## Overview

The application implements comprehensive error handling across multiple layers:

1. **Network Layer**: Automatic retry mechanism with exponential backoff
2. **API Layer**: Centralized error handling and user-friendly messages
3. **UI Layer**: Toast notifications and fallback images
4. **Routing Layer**: Custom 404 page

## Components

### 1. Axios Retry Mechanism

**Location**: `frontend/lib/api/photos.ts`

The API client uses `axios-retry` to automatically retry failed requests:

```typescript
axiosRetry(apiClient, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response?.status !== undefined && error.response.status >= 500)
    );
  },
});
```

**Features**:
- Retries up to 3 times
- Exponential backoff: 1s, 2s, 4s
- Only retries network errors and 5xx server errors
- Logs retry attempts for debugging

### 2. Error Handler Utility

**Location**: `frontend/lib/utils/error-handler.ts`

Provides centralized error handling utilities:

**Functions**:
- `getErrorType(error)`: Determines the error type from an error object
- `getErrorMessage(error, customMessage?)`: Returns user-friendly error message
- `formatErrorForLog(error)`: Formats error for logging

**Error Types**:
- `NETWORK`: Network connection failures
- `SERVER`: 5xx server errors
- `NOT_FOUND`: 404 errors
- `UNAUTHORIZED`: 401 errors
- `FORBIDDEN`: 403 errors
- `VALIDATION`: 400/422 validation errors
- `UPLOAD`: File upload failures
- `UNKNOWN`: Unknown errors

### 3. Toast Notifications

**Location**: `frontend/components/ui/toaster.tsx`

Uses shadcn/ui Toast component for user notifications:

```typescript
import { useToast } from '@/hooks/use-toast';

const { toast } = useToast();

toast({
  title: '加载失败',
  description: '无法加载图片列表，请稍后重试',
  variant: 'destructive',
});
```

**Variants**:
- `default`: Normal notifications
- `destructive`: Error notifications

### 4. Image Error Handling

**Components**: `PhotoCard`, `PhotoViewer`

Images automatically fallback to placeholder on error:

```typescript
const [imageError, setImageError] = useState(false);

<Image
  src={imageError ? '/placeholder.svg' : photo.thumbnailUrl}
  onError={() => setImageError(true)}
/>
```

**Placeholder**: `/placeholder.svg` - Custom SVG with camera icon

### 5. Custom 404 Page

**Location**: `frontend/app/not-found.tsx`

Displays when a route or resource is not found:

**Features**:
- Animated entrance
- Return to home button
- Go back button
- Friendly Chinese message

## Usage Examples

### API Error Handling

```typescript
try {
  const response = await photosApi.getPhotos({ page: 1 });
  setPhotos(response.data);
} catch (error) {
  toast({
    title: '加载失败',
    description: getErrorMessage(error),
    variant: 'destructive',
  });
}
```

### Image Error Handling

```typescript
const [imageError, setImageError] = useState(false);

const handleImageError = () => {
  console.error(`Failed to load image: ${imageUrl}`);
  setImageError(true);
  toast({
    title: '图片加载失败',
    description: '无法加载图片，请稍后重试',
    variant: 'destructive',
  });
};

<Image
  src={imageError ? '/placeholder.svg' : imageUrl}
  onError={handleImageError}
/>
```

## Error Flow

1. **Request Initiated**: User action triggers API call
2. **Network Error**: Axios retry mechanism attempts up to 3 retries
3. **Error Caught**: Error caught in try-catch block
4. **Error Processed**: Error handler extracts user-friendly message
5. **User Notified**: Toast notification displays error
6. **Fallback**: UI shows fallback state (placeholder image, error message, etc.)

## Best Practices

1. **Always use try-catch**: Wrap API calls in try-catch blocks
2. **Show user feedback**: Display toast notifications for errors
3. **Log errors**: Console.error for debugging
4. **Provide fallbacks**: Use placeholder images and error states
5. **User-friendly messages**: Use Chinese messages from error handler
6. **Retry automatically**: Let axios-retry handle transient failures

## Testing Error Handling

### Network Errors
- Disconnect network and try loading photos
- Should see retry attempts in console
- Should see error toast after retries exhausted

### Image Errors
- Use invalid image URL
- Should see placeholder image
- Should see error toast (in PhotoViewer)

### 404 Errors
- Navigate to `/photos/invalid-id`
- Should see custom 404 page
- Should be able to return home

### Server Errors
- Simulate 500 error from backend
- Should retry 3 times
- Should show error toast

## Configuration

### Retry Settings

Edit `frontend/lib/api/photos.ts`:

```typescript
axiosRetry(apiClient, {
  retries: 3, // Change number of retries
  retryDelay: axiosRetry.exponentialDelay, // Change delay strategy
});
```

### Error Messages

Edit `frontend/lib/utils/error-handler.ts`:

```typescript
const ERROR_MESSAGES: Record<ErrorType, string> = {
  [ErrorType.NETWORK]: '自定义网络错误消息',
  // ...
};
```

### Toast Duration

Edit toast calls:

```typescript
toast({
  title: '错误',
  description: '错误描述',
  variant: 'destructive',
  duration: 5000, // 5 seconds
});
```

## Requirements Satisfied

This implementation satisfies **Requirement 6.1** from the design document:
- Network error retry mechanism (axios-retry)
- Image loading error handling (onError + placeholder)
- Error toast notifications (shadcn/ui Toast)
- Custom 404 page (not-found.tsx)
