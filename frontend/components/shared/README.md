# Shared Components

This directory contains reusable components used throughout the application.

## Components

### Loading States

#### Skeleton Components (`Skeleton.tsx`)
- **Skeleton**: Base skeleton component with multiple variants (default, circular, rectangular, text)
- **PhotoCardSkeleton**: Specialized skeleton for photo cards with random aspect ratios
- **ExifPanelSkeleton**: Skeleton loader for EXIF information panel
- **ThumbnailStripSkeleton**: Skeleton loader for thumbnail strip

#### Spinner Components (`Spinner.tsx`)
- **Spinner**: Customizable loading spinner with size options and optional text
- **FullPageSpinner**: Full-page loading overlay with backdrop blur
- **InlineSpinner**: Small inline spinner for buttons and inline states

#### Upload Progress (`UploadProgress.tsx`)
- **UploadProgress**: Single file upload progress with status indicators
- **MultiUploadProgress**: Multiple file upload progress with overall summary

### Usage

```tsx
// Import individual components
import { Skeleton, PhotoCardSkeleton } from '@/components/shared/Skeleton';
import { Spinner, FullPageSpinner } from '@/components/shared/Spinner';
import { UploadProgress } from '@/components/shared/UploadProgress';

// Or use the index export
import { Skeleton, Spinner, UploadProgress } from '@/components/shared';
```

## Documentation

See [LOADING_STATES.md](./LOADING_STATES.md) for detailed documentation, usage examples, and best practices.

## Requirements

These components satisfy requirement **1.5** from the photo gallery specification:
- Skeleton screens for loading states
- Loading indicators throughout the application
- Upload progress feedback (optional)
