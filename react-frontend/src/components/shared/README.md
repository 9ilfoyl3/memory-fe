# Shared Components

This directory contains reusable components used across the React application.

## Components

### Loading States

#### Skeleton
Versatile skeleton loader for displaying loading states.

```tsx
import { Skeleton, PhotoCardSkeleton, ExifPanelSkeleton } from '@/components/shared';

// Basic skeleton
<Skeleton className="w-full h-20" />

// With variants
<Skeleton variant="circular" width={40} height={40} />
<Skeleton variant="text" width="80%" />

// Specialized skeletons
<PhotoCardSkeleton />
<ExifPanelSkeleton />
```

#### Spinner
Loading indicator with customizable size and optional text.

```tsx
import { Spinner, FullPageSpinner, InlineSpinner } from '@/components/shared';

// Basic spinner
<Spinner size="md" />

// With text
<Spinner size="lg" text="Loading photos..." />

// Centered
<Spinner centered />

// Full page
<FullPageSpinner text="Loading application..." />

// Inline (for buttons)
<InlineSpinner />
```

### Upload Components

#### UploadProgress
Displays upload progress for a single file.

```tsx
import { UploadProgress } from '@/components/shared';

<UploadProgress
  progress={75}
  fileName="photo.jpg"
  status="uploading"
  onCancel={() => console.log('Cancel')}
/>
```

#### MultiUploadProgress
Displays progress for multiple file uploads.

```tsx
import { MultiUploadProgress } from '@/components/shared';

<MultiUploadProgress
  uploads={[
    { id: '1', fileName: 'photo1.jpg', progress: 50, status: 'uploading' },
    { id: '2', fileName: 'photo2.jpg', progress: 100, status: 'success' },
  ]}
  onRetry={(id) => console.log('Retry', id)}
  onCancel={(id) => console.log('Cancel', id)}
/>
```

#### UploadProgressToast
Floating toast showing upload progress for all files. Automatically integrates with uploadStore.

```tsx
import { UploadProgressToast } from '@/components/shared';

// Simply render in your layout
<UploadProgressToast />
```

### Image Components

#### ImageLoadProgress
Displays image loading progress indicator with percentage and file size.

```tsx
import { ImageLoadProgress } from '@/components/shared';

<ImageLoadProgress
  percentage={75}
  loaded={1500000}
  total={2000000}
  isLoading={true}
/>
```

#### LazyImage
Implements lazy loading for images using Intersection Observer API.

```tsx
import { LazyImage } from '@/components/shared';

// Basic lazy loading
<LazyImage
  src="/path/to/image.jpg"
  alt="Description"
/>

// With placeholder and blur-up effect
<LazyImage
  src="/path/to/image.jpg"
  alt="Description"
  placeholder="/path/to/placeholder.jpg"
  blurUp
  rootMargin="300px"
/>
```

#### LazyBackgroundImage
Lazy loads a background image using Intersection Observer.

```tsx
import { LazyBackgroundImage } from '@/components/shared';

<LazyBackgroundImage
  src="/path/to/background.jpg"
  className="h-screen bg-cover bg-center"
>
  <div>Content here</div>
</LazyBackgroundImage>
```

## Features

### Lazy Loading
All image components support lazy loading using the Intersection Observer API:
- Images only load when they enter the viewport
- Configurable root margin for preloading
- Smooth loading transitions
- Error handling

### Accessibility
All components follow accessibility best practices:
- Proper ARIA labels
- Keyboard navigation support
- Screen reader friendly
- Semantic HTML

### Performance
Components are optimized for performance:
- Minimal re-renders
- Efficient animations
- Lazy loading support
- Code splitting ready

## Migration Notes

These components have been migrated from the Next.js frontend with the following changes:

1. **Removed 'use client' directives** - Not needed in Vite/React
2. **Updated import paths** - Changed from Next.js style to Vite style (@/ alias)
3. **Removed next/image dependencies** - Using native img tags with lazy loading
4. **Added LazyImage component** - Implements image lazy loading with Intersection Observer
5. **Updated utility imports** - Using @/lib/utils/cn instead of @/lib/utils

All functionality remains the same, with improved lazy loading capabilities.
