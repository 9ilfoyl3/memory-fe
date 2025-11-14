# Loading States and Feedback Components

This document describes the loading state and feedback components available in the application.

## Components Overview

### 1. Skeleton Components

Located in `components/shared/Skeleton.tsx`

#### Basic Skeleton
A versatile skeleton loader with multiple variants:

```tsx
import { Skeleton } from '@/components/shared/Skeleton';

// Default rectangular skeleton
<Skeleton className="w-full h-32" />

// Circular skeleton (for avatars)
<Skeleton variant="circular" width={40} height={40} />

// Text skeleton
<Skeleton variant="text" width="80%" />

// Custom dimensions
<Skeleton width={200} height={100} />
```

**Props:**
- `variant`: 'default' | 'circular' | 'rectangular' | 'text'
- `width`: string | number
- `height`: string | number
- `className`: string

#### PhotoCardSkeleton
Specialized skeleton for photo cards in the waterfall grid:

```tsx
import { PhotoCardSkeleton } from '@/components/shared/Skeleton';

<PhotoCardSkeleton />
```

Features:
- Random aspect ratios (portrait, landscape, square, wide, tall)
- Matches the style of actual photo cards
- Used in WaterfallGrid during loading

#### ExifPanelSkeleton
Skeleton loader for the EXIF information panel:

```tsx
import { ExifPanelSkeleton } from '@/components/shared/Skeleton';

<ExifPanelSkeleton />
```

Features:
- Mimics the structure of the EXIF panel
- Shows placeholders for camera info, settings, and metadata sections

#### ThumbnailStripSkeleton
Skeleton loader for the thumbnail strip:

```tsx
import { ThumbnailStripSkeleton } from '@/components/shared/Skeleton';

<ThumbnailStripSkeleton />
```

Features:
- Displays 10 thumbnail placeholders
- Horizontal scrollable layout

### 2. Spinner Components

Located in `components/shared/Spinner.tsx`

#### Basic Spinner
A loading indicator with customizable size and optional text:

```tsx
import { Spinner } from '@/components/shared/Spinner';

// Small spinner
<Spinner size="sm" />

// Medium spinner with text
<Spinner size="md" text="Loading..." />

// Large centered spinner
<Spinner size="lg" text="Please wait..." centered />
```

**Props:**
- `size`: 'sm' | 'md' | 'lg' | 'xl'
- `text`: string (optional)
- `centered`: boolean (default: false)
- `className`: string

**Sizes:**
- `sm`: 16px (w-4 h-4)
- `md`: 24px (w-6 h-6)
- `lg`: 32px (w-8 h-8)
- `xl`: 48px (w-12 h-12)

#### FullPageSpinner
A full-page loading overlay:

```tsx
import { FullPageSpinner } from '@/components/shared/Spinner';

<FullPageSpinner text="Loading photo..." />
```

Features:
- Fixed positioning covering entire viewport
- Semi-transparent backdrop with blur effect
- Centered spinner with text
- Used in photo detail page during initial load

#### InlineSpinner
A small inline spinner for buttons or inline loading states:

```tsx
import { InlineSpinner } from '@/components/shared/Spinner';

<button disabled>
  <InlineSpinner className="mr-2" />
  Uploading...
</button>
```

### 3. Upload Progress Components

Located in `components/shared/UploadProgress.tsx`

#### UploadProgress
Displays upload progress for a single file:

```tsx
import { UploadProgress } from '@/components/shared/UploadProgress';

<UploadProgress
  progress={75}
  fileName="photo.jpg"
  status="uploading"
  onCancel={() => console.log('Cancel upload')}
/>
```

**Props:**
- `progress`: number (0-100)
- `fileName`: string (optional)
- `status`: 'idle' | 'uploading' | 'success' | 'error'
- `error`: string (optional, shown when status is 'error')
- `onRetry`: () => void (optional, shown when status is 'error')
- `onCancel`: () => void (optional, shown when status is 'uploading')
- `className`: string

**Status Icons:**
- `idle`: Upload icon
- `uploading`: Spinning loader
- `success`: Green check circle
- `error`: Red X circle

#### MultiUploadProgress
Displays progress for multiple file uploads:

```tsx
import { MultiUploadProgress } from '@/components/shared/UploadProgress';

const uploads = [
  { id: '1', fileName: 'photo1.jpg', progress: 100, status: 'success' },
  { id: '2', fileName: 'photo2.jpg', progress: 50, status: 'uploading' },
  { id: '3', fileName: 'photo3.jpg', progress: 0, status: 'error', error: 'Upload failed' },
];

<MultiUploadProgress
  uploads={uploads}
  onRetry={(id) => console.log('Retry', id)}
  onCancel={(id) => console.log('Cancel', id)}
/>
```

**Props:**
- `uploads`: Array of upload objects
- `onRetry`: (id: string) => void (optional)
- `onCancel`: (id: string) => void (optional)
- `className`: string

Features:
- Overall progress bar showing total completion
- Individual progress for each file
- Scrollable list for many files
- Summary showing completed/failed counts

## Usage Examples

### WaterfallGrid Loading State

The WaterfallGrid component automatically handles loading states:

```tsx
<WaterfallGrid
  photos={photos}
  onPhotoClick={handlePhotoClick}
  onLoadMore={handleLoadMore}
  hasMore={hasMore}
  loading={loading}  // Controls skeleton display
/>
```

When `loading` is true:
- Shows 8 PhotoCardSkeleton components
- Displays "Loading more photos..." spinner at bottom (if photos exist)
- Shows empty state if no photos and not loading

### Photo Detail Page Loading

The photo detail page uses FullPageSpinner:

```tsx
if (loading) {
  return <FullPageSpinner text="加载中..." />;
}
```

### Custom Loading State

For custom components, combine skeleton and spinner:

```tsx
function MyComponent() {
  const [loading, setLoading] = useState(true);
  
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton variant="text" width="60%" />
        <Skeleton className="w-full h-48" />
        <Spinner size="sm" text="Loading content..." centered />
      </div>
    );
  }
  
  return <div>Content</div>;
}
```

### Upload with Progress

Example implementation with upload progress:

```tsx
function UploadButton() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const handleUpload = async (file: File) => {
    setUploading(true);
    setProgress(0);
    
    try {
      await photosApi.uploadPhoto(file, {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percent);
          }
        },
      });
    } finally {
      setUploading(false);
    }
  };
  
  return (
    <div>
      <input type="file" onChange={(e) => handleUpload(e.target.files[0])} />
      {uploading && (
        <UploadProgress
          progress={progress}
          fileName="photo.jpg"
          status="uploading"
        />
      )}
    </div>
  );
}
```

## Best Practices

1. **Use appropriate loading indicators:**
   - Skeleton for content placeholders
   - Spinner for actions and processes
   - Progress bars for uploads/downloads

2. **Provide feedback:**
   - Always show loading state for async operations
   - Include descriptive text when possible
   - Show progress percentage for long operations

3. **Maintain layout stability:**
   - Use skeletons that match the final content dimensions
   - Avoid layout shifts when content loads

4. **Consider user experience:**
   - Show skeletons for initial loads
   - Use spinners for subsequent loads
   - Provide cancel/retry options for long operations

5. **Accessibility:**
   - All loading components include proper ARIA attributes
   - Animations respect prefers-reduced-motion

## Requirements Satisfied

This implementation satisfies requirement **1.5**:
- ✅ Created Skeleton.tsx with multiple variants
- ✅ WaterfallGrid uses skeleton screens for loading states
- ✅ Added Spinner component for loading indicators
- ✅ Added UploadProgress component for upload feedback (optional)
