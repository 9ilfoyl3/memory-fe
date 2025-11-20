# Design Document

## Overview

This feature implements a dark mode toggle with a circular expansion animation effect using the View Transitions API. The implementation follows the pattern demonstrated in the Element Plus website, where theme changes are animated with a circular clip-path that expands or contracts from the button's position.

The design leverages existing View Transitions infrastructure in the codebase while adding theme-specific functionality. The solution is built with React hooks for state management, localStorage for persistence, and CSS custom properties for theming.

## Architecture

### Component Structure

```
GalleryInfo (Modified)
├── Theme Toggle Button (New)
│   ├── Icon (Moon/Sun)
│   └── Click Handler
└── Existing Upload Functionality

Theme System
├── useTheme Hook (New)
│   ├── Theme State Management
│   ├── localStorage Persistence
│   └── Animation Orchestration
└── Theme Utilities (New)
    ├── Theme Detection
    ├── Theme Application
    └── Animation Helpers
```

### Data Flow

1. **User Interaction**: User clicks theme toggle button in GalleryInfo
2. **Event Capture**: Click event captures mouse coordinates (clientX, clientY)
3. **Transition Initiation**: useTheme hook calls View Transitions API
4. **DOM Update**: Theme class is toggled on document root
5. **Animation Execution**: Custom clip-path animation runs from button position
6. **Persistence**: New theme preference is saved to localStorage

### Technology Stack

- **React Hooks**: Custom useTheme hook for state management
- **View Transitions API**: Native browser API for smooth transitions
- **CSS Custom Properties**: Existing theme variables in globals.css
- **localStorage**: Browser storage for theme persistence
- **Lucide React**: Icons for theme toggle button (Moon/Sun)

## Components and Interfaces

### 1. useTheme Hook

**Location**: `frontend/lib/hooks/useTheme.ts`

**Purpose**: Manages theme state, persistence, and animated transitions

**Interface**:
```typescript
interface UseThemeReturn {
  theme: 'light' | 'dark';
  toggleTheme: (event?: React.MouseEvent) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  isTransitioning: boolean;
}

function useTheme(): UseThemeReturn;
```

**Key Features**:
- Detects initial theme from localStorage or defaults to 'light'
- Applies theme class to document.documentElement
- Orchestrates View Transitions API with circular clip-path animation
- Calculates animation radius based on click position and viewport dimensions
- Handles browser compatibility (falls back to instant theme change)
- Persists theme preference to localStorage

**Implementation Details**:
- Uses `useState` for theme state
- Uses `useEffect` for initial theme application and persistence
- Calculates circular radius using `Math.hypot()` to find distance to farthest corner
- Applies different animations for light→dark (expand) vs dark→light (contract)
- Uses `::view-transition-new(root)` for expansion animation
- Uses `::view-transition-old(root)` for contraction animation

### 2. Theme Utilities

**Location**: `frontend/lib/utils/theme.ts`

**Purpose**: Provides helper functions for theme operations

**Functions**:
```typescript
// Get stored theme preference
function getStoredTheme(): 'light' | 'dark' | null;

// Store theme preference
function storeTheme(theme: 'light' | 'dark'): void;

// Apply theme to document
function applyTheme(theme: 'light' | 'dark'): void;

// Calculate animation radius from point to viewport corners
function calculateAnimationRadius(x: number, y: number): number;
```

### 3. GalleryInfo Component (Modified)

**Location**: `frontend/components/gallery/GalleryInfo.tsx`

**Changes**:
- Import useTheme hook and Moon/Sun icons
- Add theme toggle button in the header area
- Position button in top-right corner of the card
- Pass click event to toggleTheme for animation origin
- Update button icon based on current theme

**Button Placement**:
```
┌─────────────────────────────────┐
│ 📷 Gallery Title        🌙/☀️  │ ← Theme toggle button
│                                 │
│ Description text...             │
│                                 │
│ [Upload Button]                 │
└─────────────────────────────────┘
```

### 4. CSS Styles (Modified)

**Location**: `frontend/app/globals.css`

**Changes**:
- Add styles to disable default view-transition animations for theme changes
- Ensure theme transitions don't interfere with photo transitions

**New CSS**:
```css
/* Disable default animations for theme transitions */
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
}

/* Ensure proper z-index for dark mode transition */
.dark::view-transition-old(root) {
  z-index: 100;
}
```

## Data Models

### Theme State

```typescript
type Theme = 'light' | 'dark';

interface ThemeState {
  current: Theme;
  isTransitioning: boolean;
}
```

### localStorage Schema

```typescript
{
  "theme": "light" | "dark"
}
```

**Key**: `theme`
**Value**: `"light"` or `"dark"`

## Error Handling

### Browser Compatibility

**Issue**: View Transitions API not supported in all browsers

**Solution**: 
- Check for API support using `'startViewTransition' in document`
- Fall back to instant theme change without animation
- Ensure theme functionality works regardless of animation support

### Animation Failures

**Issue**: View transition may fail or be interrupted

**Solution**:
- Wrap transition in try-catch block
- Ensure theme is applied even if animation fails
- Log warnings for debugging but don't block user interaction

### localStorage Errors

**Issue**: localStorage may be unavailable (private browsing, quota exceeded)

**Solution**:
- Wrap localStorage operations in try-catch
- Fall back to session-only theme state if persistence fails
- Default to light theme if no stored preference is available

### Race Conditions

**Issue**: Multiple rapid theme toggles could cause conflicts

**Solution**:
- Track `isTransitioning` state to prevent overlapping animations
- Disable button during transition (optional, for better UX)
- Ensure each transition completes before starting a new one

## Testing Strategy

### Unit Tests

**File**: `frontend/lib/hooks/useTheme.test.ts`

**Test Cases**:
1. Hook initializes with default light theme
2. Hook loads stored theme from localStorage
3. toggleTheme switches between light and dark
4. setTheme applies specific theme
5. Theme preference is persisted to localStorage
6. Hook handles missing localStorage gracefully

**File**: `frontend/lib/utils/theme.test.ts`

**Test Cases**:
1. getStoredTheme returns correct value
2. storeTheme saves to localStorage
3. applyTheme adds/removes dark class
4. calculateAnimationRadius returns correct values

### Component Tests

**File**: `frontend/components/gallery/GalleryInfo.test.tsx`

**Test Cases**:
1. Theme toggle button renders with correct icon
2. Clicking button triggers theme change
3. Icon updates when theme changes
4. Button is accessible (keyboard navigation, ARIA labels)

### Integration Tests

**File**: `tests/e2e/theme-toggle.spec.ts`

**Test Cases**:
1. Theme toggle button is visible in gallery
2. Clicking button changes theme across entire app
3. Theme preference persists after page reload
4. Theme change animation plays (if supported)
5. All UI components update with new theme colors

### Visual Regression Tests

**Test Cases**:
1. Screenshot of light theme
2. Screenshot of dark theme
3. Screenshot of theme toggle button in both states
4. Verify color contrast meets accessibility standards

## Implementation Notes

### Animation Algorithm

The circular expansion animation is achieved using the following algorithm:

1. **Capture Click Position**: Get `clientX` and `clientY` from mouse event
2. **Calculate Radius**: Find distance from click point to farthest viewport corner
   ```typescript
   const radius = Math.hypot(
     Math.max(clientX, innerWidth - clientX),
     Math.max(clientY, innerHeight - clientY)
   );
   ```
3. **Create Clip Path**: Define circular clip-path with calculated radius
4. **Animate**: Use Web Animations API to animate clip-path from 0 to radius (or reverse)
5. **Apply to Pseudo-element**: Target `::view-transition-new(root)` or `::view-transition-old(root)`

### Direction Logic

- **Light → Dark**: Expand from button (animate `::view-transition-new(root)`)
  - Start: `circle(0% at x y)`
  - End: `circle(radius at x y)`
  
- **Dark → Light**: Contract to button (animate `::view-transition-old(root)`)
  - Start: `circle(radius at x y)`
  - End: `circle(0% at x y)`

### Performance Considerations

- Use `will-change: transform` on animated elements
- Keep animation duration at 500ms for smooth but not sluggish feel
- Use `cubic-bezier(0.4, 0, 0.2, 1)` easing for natural motion
- Avoid triggering layout recalculations during animation

### Accessibility

- Provide clear ARIA labels for theme toggle button
- Ensure sufficient color contrast in both themes
- Support keyboard navigation (Enter/Space to toggle)
- Announce theme changes to screen readers
- Respect `prefers-color-scheme` media query (future enhancement)

## Future Enhancements

1. **System Theme Detection**: Auto-detect OS theme preference
2. **Scheduled Theme**: Auto-switch based on time of day
3. **Custom Themes**: Allow users to create custom color schemes
4. **Transition Customization**: Let users choose animation style or disable it
5. **Theme Preview**: Show preview before applying theme
