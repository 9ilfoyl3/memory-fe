/**
 * App Component - Root Application Component
 * 
 * Configures the routing system with React Router, AnimatePresence for page transitions,
 * and integrates global providers (SWR, Toaster).
 * 
 * Features:
 * - BrowserRouter for client-side routing
 * - AnimatePresence for smooth page transitions
 * - ScrollRestoration for scroll position management
 * - Global SWR configuration
 * - Toast notification system
 * - Route-level code splitting with React.lazy
 * 
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 13.2
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { SWRProvider } from '@/components/providers/SWRProvider';
import { Toaster } from '@/components/ui/toaster';
import { FullPageSpinner } from '@/components/shared/Spinner';

// Lazy load page components for code splitting
const GalleryPage = lazy(() => import('@/pages/GalleryPage'));
const PhotoDetailPage = lazy(() => import('@/pages/PhotoDetailPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

/**
 * AnimatedRoutes Component
 * Wraps routes with AnimatePresence for page transition animations
 * Includes Suspense boundary for lazy-loaded routes
 */
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Suspense fallback={<FullPageSpinner text="加载中..." />}>
        <Routes location={location} key={location.pathname}>
          {/* Gallery Page - Home Route */}
          <Route path="/" element={<GalleryPage />} />
          
          {/* Photo Detail Page - Dynamic Route */}
          <Route path="/photos/:id" element={<PhotoDetailPage />} />
          
          {/* 404 Not Found - Catch All Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

/**
 * ScrollRestoration Component
 * Manages scroll position when navigating between pages
 * Scrolls to top on route change (except when returning to gallery with saved position)
 */
function ScrollRestoration() {
  const location = useLocation();

  // Scroll to top on route change (gallery page handles its own scroll restoration)
  React.useEffect(() => {
    // Don't scroll to top for gallery page - it manages its own scroll position
    if (location.pathname !== '/') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  return null;
}

/**
 * App Component
 * Root component that sets up the application structure with:
 * - BrowserRouter for routing
 * - SWRProvider for data fetching configuration
 * - AnimatedRoutes for page transitions
 * - ScrollRestoration for scroll management
 * - Toaster for global notifications
 */
function App() {
  return (
    <BrowserRouter>
      <SWRProvider>
        {/* Scroll Restoration */}
        <ScrollRestoration />
        
        {/* Animated Routes with Page Transitions */}
        <AnimatedRoutes />
        
        {/* Global Toast Notifications */}
        <Toaster />
      </SWRProvider>
    </BrowserRouter>
  );
}

export default App;
