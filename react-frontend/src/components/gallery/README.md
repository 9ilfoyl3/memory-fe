# Gallery Components

This directory contains the gallery-related components for the photo gallery application.

## Components

### PhotoCard

Displays a single photo card with thumbnail image in the waterfall grid.

**Features:**
- Maintains original aspect ratio
- Enhanced hover and tap animations using Framer Motion
- Live photo indicator icon with spring animation
- Framer Motion layoutId for shared element transitions
- Click handler with element reference for transition animations
- Native img with lazy loading (no next/image dependency)
- Blur placeholder while loading

**Enhanced Animations:**
- `whileHover`: Scale up to 1.05 with shadow
- `whileTap`: Scale down to 0.98 for tactile feedback
- Card entrance: Fade in from bottom with stagger
- Hover overlay: Smooth fade in/out with title scale animation
- Live photo icon: Spring animation on mount

**Props:**
- `photo`: Photo object with metadata
- `onClick`: Callback with DOM element reference
- `className`: Optional additional classes
- `priority`: Whether to eagerly load the image

**Requirements:** 4.1, 4.2, 4.3, 4.4, 4.5, 6.1, 6.2, 7.1, 7.2, 7.3, 7.4, 7.5

### WaterfallGrid

Displays photos in a responsive masonry/waterfall layout using CSS columns.

**Features:**
- GalleryInfo card as the first grid item
- Responsive column count (1-2 on mobile, 2-3 on tablet, 3-4 on desktop)
- Infinite scroll with automatic loading
- Enhanced card entrance animations with stagger effect
- Loading skeleton screens
- Empty state handling
- Maintains photo aspect ratios

**Enhanced Animations:**
- Staggered card entrance animations (0.05s delay per card, max 1s)
- Smooth fade-in for empty state
- Animated loading indicators

**Props:**
- `photos`: Array of photos to display
- `onPhotoClick`: Callback when a photo is clicked
- `onLoadMore`: Callback to load more photos
- `hasMore`: Whether there are more photos to load
- `loading`: Whether photos are currently being loaded
- `onFilesSelected`: Optional callback for file uploads
- `className`: Optional additional classes

**Requirements:** 4.1, 4.2, 4.3, 4.4, 4.5, 6.1, 6.2, 7.1, 7.2, 7.3, 7.4, 7.5

### GalleryInfo

Displays gallery information as the first card in the waterfall grid.

**Features:**
- Consistent styling with PhotoCard
- Gallery name, description, and icon
- Upload button with file selection dialog
- Drag-and-drop upload support
- Theme toggle button
- Responsive design

**Props:**
- `className`: Optional additional classes
- `onFilesSelected`: Optional callback when files are selected

**Requirements:** 7.1, 7.2, 7.3, 7.4, 7.5

## Migration Notes

### Changes from Next.js Version

1. **Image Component**: Replaced `next/image` with native `<img>` tag
   - Added manual lazy loading with `loading="lazy"` attribute
   - Implemented blur placeholder using inline styles
   - Added image load state management

2. **Enhanced Animations**: Added comprehensive Framer Motion animations
   - PhotoCard: hover, tap, entrance, and overlay animations
   - WaterfallGrid: staggered entrance animations for cards
   - Live photo icon: spring animation on mount

3. **LayoutId Support**: Added `layoutId={`photo-${photo.id}`}` to PhotoCard
   - Enables shared element transitions between gallery and detail pages
   - Works with Framer Motion's AnimatePresence

4. **Removed Dependencies**: No Next.js specific imports
   - All components are pure React + Framer Motion
   - Compatible with React Router

## Usage Example

```tsx
import { WaterfallGrid } from '@/components/gallery';
import { usePhotos } from '@/lib/hooks';

function GalleryPage() {
  const { photos, loading, hasMore, loadMore } = usePhotos();
  
  const handlePhotoClick = (photo: Photo, element: HTMLElement) => {
    // Navigate to detail page with transition
    navigate(`/photos/${photo.id}`);
  };
  
  const handleFilesSelected = (files: File[]) => {
    // Handle file upload
  };
  
  return (
    <WaterfallGrid
      photos={photos}
      onPhotoClick={handlePhotoClick}
      onLoadMore={loadMore}
      hasMore={hasMore}
      loading={loading}
      onFilesSelected={handleFilesSelected}
    />
  );
}
```

## Animation Performance

All animations are optimized for 60fps performance:
- Use `transform` and `opacity` for hardware acceleration
- Stagger delays are capped at 1s to prevent long waits
- Animations use custom cubic-bezier easing: `[0.43, 0.13, 0.23, 0.96]`
- Spring animations use optimized stiffness and damping values

## Testing

Components include data-testid attributes for testing:
- `photo-card`: PhotoCard component
- `live-photo-indicator`: Live photo icon
- `waterfall-grid`: Grid container
- `gallery-info`: GalleryInfo card
- `theme-toggle-button`: Theme toggle button
- `upload-button`: Upload button
- `file-input`: Hidden file input
