/**
 * AnimationProvider Component
 * 
 * Wraps the application with Framer Motion's AnimatePresence to enable
 * page transition animations between routes.
 * 
 * Features:
 * - Enables shared layout animations using layoutId
 * - Configures mode="wait" to wait for exit animations before entering
 * - Provides smooth transitions between gallery and detail pages
 * 
 * Note: In React Router, AnimatePresence should wrap the Routes component
 * and use location.pathname as the key for proper animation handling.
 * 
 * Requirements: 3.5, 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5
 */

import { AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';

interface AnimationProviderProps {
  children: ReactNode;
}

/**
 * Animation Provider Component
 * Provides AnimatePresence context for page transitions
 * 
 * Usage:
 * <AnimationProvider>
 *   <Routes>
 *     <Route path="/" element={<GalleryPage />} />
 *     <Route path="/photos/:id" element={<PhotoDetailPage />} />
 *   </Routes>
 * </AnimationProvider>
 */
export function AnimationProvider({ children }: AnimationProviderProps) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <div key={location.pathname}>{children}</div>
    </AnimatePresence>
  );
}
