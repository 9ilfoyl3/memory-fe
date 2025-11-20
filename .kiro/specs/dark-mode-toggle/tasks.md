# Implementation Plan

- [x] 1. Create theme utility functions





  - Create `frontend/lib/utils/theme.ts` with helper functions for theme operations
  - Implement `getStoredTheme()` to retrieve theme from localStorage
  - Implement `storeTheme()` to persist theme preference
  - Implement `applyTheme()` to add/remove dark class on document root
  - Implement `calculateAnimationRadius()` to compute circular animation radius from click position
  - _Requirements: 1.1, 4.2, 5.5_
- [x] 2. Create useTheme custom hook




- [ ] 2. Create useTheme custom hook

  - Create `frontend/lib/hooks/useTheme.ts` with theme management logic
  - Implement state management for current theme and transition status
  - Implement theme initialization from localStorage on mount
  - Implement `toggleTheme()` function with View Transitions API integration
  - Implement `setTheme()` function for direct theme setting
  - Add circular clip-path animation logic for light→dark transition (expansion)
  - Add circular clip-path animation logic for dark→light transition (contraction)
  - Implement browser compatibility fallback for unsupported browsers
  - Add localStorage persistence on theme change
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 4.1, 4.2, 4.3, 5.1, 5.2, 5.3, 5.4, 5.5_


- [x] 3. Update global CSS for theme transitions




  - Modify `frontend/app/globals.css` to disable default view-transition animations
  - Add CSS rule to disable animation on `::view-transition-old(root)` and `::view-transition-new(root)`
  - Add z-index rule for `.dark::view-transition-old(root)` to ensure proper layering
  - _Requirements: 3.7_


- [x] 4. Add theme toggle button to GalleryInfo component




  - Modify `frontend/components/gallery/GalleryInfo.tsx` to import useTheme hook
  - Import Moon and Sun icons from lucide-react
  - Add theme toggle button in the card header area (top-right position)
  - Implement conditional icon rendering (Moon for light mode, Sun for dark mode)
  - Add click handler that calls `toggleTheme()` with mouse event
  - Style button with hover effects and proper spacing
  - Add ARIA labels for accessibility
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2_


- [x] 5. Write unit tests for theme utilities




  - Create `frontend/lib/utils/theme.test.ts`
  - Write test for `getStoredTheme()` returning correct values
  - Write test for `storeTheme()` saving to localStorage
  - Write test for `applyTheme()` adding/removing dark class
  - Write test for `calculateAnimationRadius()` computing correct radius
  - Write test for localStorage error handling
  - _Requirements: 1.1, 4.4, 5.5_

- [x] 6. Write unit tests for useTheme hook




  - Create `frontend/lib/hooks/useTheme.test.ts`
  - Write test for hook initialization with default light theme
  - Write test for hook loading stored theme from localStorage
  - Write test for `toggleTheme()` switching between themes
  - Write test for `setTheme()` applying specific theme
  - Write test for theme persistence to localStorage
  - Write test for graceful handling of missing localStorage
  - Write test for View Transitions API fallback
  - _Requirements: 1.1, 1.2, 1.5, 4.1, 4.2, 4.3, 4.4, 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 7. Write component tests for GalleryInfo




  - Update `frontend/components/gallery/GalleryInfo.test.tsx`
  - Write test for theme toggle button rendering with correct icon
  - Write test for button click triggering theme change
  - Write test for icon updating when theme changes
  - Write test for button accessibility (keyboard navigation, ARIA)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 8. Write E2E tests for theme toggle functionality






  - Create `tests/e2e/theme-toggle.spec.ts`
  - Write test for theme toggle button visibility in gallery
  - Write test for clicking button changing theme across entire app
  - Write test for theme preference persisting after page reload
  - Write test for theme change animation playing (if supported)
  - Write test for all UI components updating with new theme colors
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 4.1, 4.3_
