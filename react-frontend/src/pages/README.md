# Pages

This directory contains the page components for the React application using React Router.

## Overview

The pages are the top-level route components that correspond to different URLs in the application. Each page component handles its own data fetching, state management, and layout.

## Pages

### GalleryPage.tsx

**Route:** `/`

The main gallery page displaying photos in a waterfall layout.

**Features:**
- Fetches and displays photos in a responsive waterfall grid
- Infinite scroll pagination
- Photo upload functionality
- Scroll position preservation (restores scroll when returning from detail page)
- Page-level fade in/out animations
- Upload progress tracking

**Key Hooks:**
- `usePhotoStore` - Manages photos, pagination, and scroll position
- `useUploadStore` - Manages photo uploads
- `useNavigate` - React Router navigation

**Requirements:** 3.1, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5

### PhotoDetailPage.tsx

**Route:** `/photos/:id`

The photo detail page showing a single photo with full information.

**Features:**
- Displays high-resolution photo
- EXIF information panel (right sidebar on desktop, bottom on mobile)
- Thumbnail strip for navigation
- Keyboard navigation (Arrow keys, Escape)
- Adjacent photo preloading
- Page-level fade in/out animations
- Responsive layout

**Key Hooks:**
- `useParams` - Gets photo ID from URL
- `useNavigate` - React Router navigation
- `usePhotoStore` - Accesses cached photos from gallery

**Requirements:** 3.2, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5

### NotFoundPage.tsx

**Route:** `*` (catch-all)

The 404 error page displayed when a route is not found.

**Features:**
- Animated 404 message
- Navigation buttons (home, back)
- Dark mode support
- Decorative animations

**Requirements:** 3.1, 5.1, 5.2, 5.3

## Navigation

All pages use React Router's navigation hooks:

```typescript
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();

// Navigate to a route
navigate('/photos/123');

// Go back
navigate(-1);
```

## Page Transitions

All pages include Framer Motion animations for smooth transitions:

```typescript
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.4, ease: 'easeInOut' }}
>
  {/* Page content */}
</motion.div>
```

These animations are coordinated by `AnimatePresence` in the App component.

## Scroll Position Management

The GalleryPage implements scroll position preservation:

1. **Save on unmount:** Saves current scroll position to store
2. **Restore on mount:** Restores scroll position when returning from detail page

This ensures users return to the same position in the gallery after viewing a photo.

## Data Flow

### GalleryPage
1. Fetches photos from API on mount
2. Stores photos in Zustand store
3. Handles infinite scroll pagination
4. Saves scroll position before navigation
5. Restores scroll position on return

### PhotoDetailPage
1. Gets photo ID from URL params
2. Fetches photo details from API
3. Uses cached photos from store for navigation
4. Preloads adjacent photos
5. Handles keyboard navigation

## Error Handling

All pages implement error handling:

- API errors show toast notifications
- Loading states display spinners
- Error states show user-friendly messages
- Fallback navigation options

## Responsive Design

Pages adapt to different screen sizes:

- **Mobile (< 640px):** Single column, bottom navigation
- **Tablet (640px - 1024px):** 2-3 columns, adapted layout
- **Desktop (> 1024px):** Full layout with sidebars

## Migration Notes

These pages replace the Next.js App Router pages:

- `frontend/app/page.tsx` → `GalleryPage.tsx`
- `frontend/app/photos/[id]/page.tsx` → `PhotoDetailPage.tsx`
- `frontend/app/not-found.tsx` → `NotFoundPage.tsx`

Key differences:
- Use `useNavigate()` instead of `useRouter()`
- Use `useParams()` instead of Next.js params
- No `'use client'` directive needed
- Direct import of components (no dynamic imports needed)
- Scroll restoration handled manually
