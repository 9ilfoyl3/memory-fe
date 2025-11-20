# Detail Components

Photo detail page components migrated from Next.js to React.

## Components

### PhotoViewer
Main photo viewer component with:
- ✅ Removed `next/image` dependency - using native `<img>` and `<motion.img>`
- ✅ Added `layoutId` for shared element transitions with Framer Motion
- ✅ Implemented touch gesture support (swipe left/right to navigate)
- ✅ Keyboard navigation (Arrow keys, ESC)
- ✅ Image load progress tracking
- ✅ Live photo support
- ✅ Error handling with toast notifications

**Key Changes:**
- Replaced `Image` from `next/image` with `motion.img` for shared element transitions
- Added `layoutId={`photo-${photo.id}`}` for seamless transitions from gallery
- Implemented drag gesture handling with `onDragEnd` for touch navigation
- Removed Next.js specific props (priority, quality, placeholder, blurDataURL)
- Using native image loading with `loading="eager"`

### ExifPanel
EXIF metadata display panel with:
- ✅ Responsive layout (desktop: right panel, mobile: bottom panel)
- ✅ Camera information display
- ✅ Camera settings display
- ✅ Metadata display (date, dimensions, file size, location)
- ✅ Improved mobile spacing and typography

**Key Changes:**
- Enhanced responsive classes: `lg:` prefixes for desktop-specific styles
- Adjusted padding and spacing for mobile: `p-4 lg:p-6`
- Improved text sizing: `text-xs lg:text-sm` for better mobile readability
- Added `break-all` for long text on mobile
- Changed sticky behavior: `lg:sticky lg:top-0` only on desktop

### ThumbnailStrip
Horizontal scrollable thumbnail navigation with:
- ✅ Removed `next/image` dependency - using native `<img>`
- ✅ Auto-scroll to selected thumbnail
- ✅ Live photo indicators
- ✅ Hover and focus states

**Key Changes:**
- Replaced `Image` component with native `<img>`
- Removed Next.js specific props (fill, sizes, placeholder, blurDataURL)
- Using native `loading="lazy"` for performance

### LivePhotoPlayer
Video player for live photos with:
- ✅ Play/pause controls
- ✅ Hover to show controls
- ✅ Live photo badge
- ✅ Playing indicator
- ✅ No changes needed (already React-compatible)

## Usage

```tsx
import { PhotoViewer, ExifPanel, ThumbnailStrip } from '@/components/detail';

// In PhotoDetailPage
<div className="flex flex-col lg:flex-row h-full">
  <div className="flex-1">
    <PhotoViewer
      photo={currentPhoto}
      onClose={handleClose}
      onNavigate={handleNavigate}
    />
    <ThumbnailStrip
      photos={adjacentPhotos}
      currentPhotoId={currentPhoto.id}
      onPhotoChange={handlePhotoChange}
    />
  </div>
  <ExifPanel exif={currentPhoto.exif} />
</div>
```

## Shared Element Transitions

The `PhotoViewer` component uses Framer Motion's `layoutId` to create smooth transitions:

```tsx
// In PhotoCard (gallery)
<motion.div layoutId={`photo-${photo.id}`}>
  <img src={photo.thumbnailUrl} />
</motion.div>

// In PhotoViewer (detail)
<motion.img layoutId={`photo-${photo.id}`} src={photo.largeUrl} />
```

This creates a seamless zoom animation when navigating from gallery to detail.

## Touch Gestures

The `PhotoViewer` supports swipe gestures for navigation:

- **Swipe Left**: Next photo
- **Swipe Right**: Previous photo
- **Threshold**: 50px minimum swipe distance
- **Velocity**: 0.5 minimum velocity for quick swipes

Implementation uses Framer Motion's drag API:

```tsx
<motion.div
  drag="x"
  dragConstraints={{ left: 0, right: 0 }}
  dragElastic={0.2}
  onDragEnd={handleDragEnd}
>
```

## Responsive Design

### Desktop (lg and above)
- ExifPanel: Fixed width right sidebar (w-80 xl:w-96)
- PhotoViewer: Flexible width main area
- ThumbnailStrip: Full width at bottom

### Mobile (below lg)
- Layout changes to vertical stack
- ExifPanel: Full width at bottom with border-top
- Reduced padding and font sizes
- Touch-optimized spacing

## Migration Notes

### Removed Dependencies
- `next/image` → Native `<img>` and `<motion.img>`
- Next.js specific image optimization features

### Added Features
- Framer Motion `layoutId` for shared element transitions
- Touch gesture support with drag API
- Enhanced responsive design for mobile

### Maintained Features
- All existing functionality preserved
- Image load progress tracking
- Keyboard navigation
- Live photo support
- EXIF data display
- Error handling

## Requirements Satisfied

- ✅ 4.1: Shared element transition from gallery to detail
- ✅ 4.2: Reverse transition from detail to gallery
- ✅ 4.3: Maintain aspect ratio during animation
- ✅ 4.4: Use Framer Motion layoutId
- ✅ 4.5: 0.4-0.6s animation with ease-in-out
- ✅ 8.1: Display high-res image in center
- ✅ 8.2: Thumbnail strip at bottom
- ✅ 8.3: EXIF panel on right (desktop) / bottom (mobile)
- ✅ 8.4: Keyboard navigation support
- ✅ 8.5: Live photo playback
- ✅ 14.4: Responsive EXIF panel layout
- ✅ 14.5: Touch gesture support for navigation
