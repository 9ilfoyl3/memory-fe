# Custom Hooks

This directory contains custom React hooks for the photo gallery application.

## Migrated Hooks

The following hooks have been migrated from Next.js to React Router:

### usePhotoTransition

Manages photo transition animations between gallery and detail views using Framer Motion's layoutId.

**Changes from Next.js:**
- ✅ Updated to use `useNavigate` from `react-router-dom` instead of Next.js `useRouter`
- ✅ Navigation now uses `navigate('/photos/123')` instead of `router.push('/photos/123')`

**Usage:**
```tsx
import { usePhotoTransition } from '@/lib/hooks';

const { getLayoutId, handlePhotoClick } = usePhotoTransition();

<motion.div
  layoutId={getLayoutId(photo.id)}
  onClick={(e) => handlePhotoClick(photo, e.currentTarget)}
>
  <img src={photo.thumbnailUrl} alt={photo.title} />
</motion.div>
```

### useViewTransition

Provides smooth page transitions using the browser's native View Transitions API.

**Changes from Next.js:**
- ✅ Updated to use `useNavigate` from `react-router-dom`
- ✅ Back navigation now uses `navigate(-1)` instead of `router.back()`

**Usage:**
```tsx
import { useViewTransition } from '@/lib/hooks';

const { navigate, navigateBack, isSupported } = useViewTransition();

// Navigate with transition
navigate('/photos/123');

// Navigate back with transition
navigateBack();
```

### useViewTransitionRouter

Wraps React Router's navigate with View Transitions API support.

**Changes from Next.js:**
- ✅ Updated to use `useNavigate` from `react-router-dom`
- ✅ Forward navigation now uses `navigate(1)` instead of `router.forward()`

**Usage:**
```tsx
import { useViewTransitionRouter } from '@/lib/hooks';

const router = useViewTransitionRouter();

router.push('/photos/123');
router.back();
router.forward();
```

## Other Hooks

### useInfiniteScroll
Handles infinite scroll functionality for the photo gallery.

### usePhotos
Fetches photo data with SWR caching and pagination support.

### usePhotoUpload
Manages photo upload state and progress.

### useImageLoadProgress
Tracks image loading progress using XMLHttpRequest.

### useAdjacentPhotoPreload
Preloads adjacent photos for better navigation performance.

## Barrel Export

All hooks are exported from `index.ts` for convenient importing:

```tsx
import {
  usePhotoTransition,
  useViewTransition,
  useViewTransitionRouter,
  useInfiniteScroll,
  usePhotos,
  usePhotoUpload,
  useImageLoadProgress,
  useAdjacentPhotoPreload,
} from '@/lib/hooks';
```

## Migration Notes

### Key Differences: Next.js vs React Router

| Feature | Next.js | React Router |
|---------|---------|--------------|
| Import | `useRouter` from `next/navigation` | `useNavigate` from `react-router-dom` |
| Navigate | `router.push('/path')` | `navigate('/path')` |
| Go Back | `router.back()` | `navigate(-1)` |
| Go Forward | `router.forward()` | `navigate(1)` |
| Get Params | `useParams()` from `next/navigation` | `useParams()` from `react-router-dom` |

### Testing

All hooks have been verified to:
- ✅ Import correctly
- ✅ Export from barrel file
- ✅ Have proper TypeScript types
- ✅ Use React Router navigation APIs

Run the verification script:
```bash
# The __verify__.ts file ensures all imports work correctly
```

## Requirements Satisfied

This migration satisfies **Requirement 10.2** from the requirements document:
- ✅ API 集成保持 - All hooks maintain their existing API interfaces
- ✅ Navigation updated to use React Router
- ✅ All functionality preserved
