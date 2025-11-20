/**
 * Custom hook for View Transitions API
 * Provides smooth page transitions using browser's native View Transitions
 */

import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';

/**
 * Check if View Transitions API is supported
 */
function isViewTransitionSupported(): boolean {
  return typeof document !== 'undefined' && 'startViewTransition' in document;
}

/**
 * Hook to use View Transitions for navigation
 * Falls back to regular navigation if not supported
 */
export function useViewTransition() {
  const navigate = useNavigate();

  /**
   * Navigate with view transition
   * @param url - URL to navigate to
   */
  const navigateWithTransition = useCallback(
    (url: string) => {
      if (isViewTransitionSupported()) {
        console.log('support transition api');
        // Use View Transitions API
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (document as any).startViewTransition(() => {
          navigate(url);
        });
      } else {
        // Fallback to regular navigation
        navigate(url);
      }
    },
    [navigate]
  );

  /**
   * Navigate back with view transition
   */
  const navigateBack = useCallback(() => {
    if (isViewTransitionSupported()) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (document as any).startViewTransition(() => {
        navigate(-1);
      });
    } else {
      navigate(-1);
    }
  }, [navigate]);

  return {
    navigate: navigateWithTransition,
    navigateBack,
    isSupported: isViewTransitionSupported(),
  };
}
