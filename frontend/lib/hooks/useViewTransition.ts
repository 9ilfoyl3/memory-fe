/**
 * Custom hook for View Transitions API
 * Provides smooth page transitions using browser's native View Transitions
 */

import { useRouter } from 'next/navigation';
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
  const router = useRouter();

  /**
   * Navigate with view transition
   * @param url - URL to navigate to
   */
  const navigate = useCallback(
    (url: string) => {
      if (isViewTransitionSupported()) {
        console.log('support transition api');
        // Use View Transitions API
        (document as any).startViewTransition(() => {
          router.push(url);
        });
      } else {
        // Fallback to regular navigation
        router.push(url);
      }
    },
    [router]
  );

  /**
   * Navigate back with view transition
   */
  const navigateBack = useCallback(() => {
    if (isViewTransitionSupported()) {
      (document as any).startViewTransition(() => {
        router.back();
      });
    } else {
      router.back();
    }
  }, [router]);

  return {
    navigate,
    navigateBack,
    isSupported: isViewTransitionSupported(),
  };
}
