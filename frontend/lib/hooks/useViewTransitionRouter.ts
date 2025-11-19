/**
 * Custom hook for Next.js router with View Transitions API support
 * Intercepts navigation to apply view transitions
 */

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

interface ViewTransitionRouter {
  push: (href: string) => void;
  back: () => void;
  forward: () => void;
}

/**
 * Hook that wraps Next.js router with View Transitions API support
 * 
 * @example
 * ```tsx
 * const router = useViewTransitionRouter();
 * router.push('/photos/123'); // Will use view transition if supported
 * ```
 */
export function useViewTransitionRouter(): ViewTransitionRouter {
  const router = useRouter();

  const push = useCallback(
    (href: string) => {
      // Check if View Transitions API is supported
      if (!document.startViewTransition) {
        router.push(href);
        return;
      }

      // Use View Transitions API
      document.startViewTransition(() => {
        router.push(href);
      });
    },
    [router]
  );

  const back = useCallback(() => {
    if (!document.startViewTransition) {
      router.back();
      return;
    }

    document.startViewTransition(() => {
      router.back();
    });
  }, [router]);

  const forward = useCallback(() => {
    if (!document.startViewTransition) {
      router.forward();
      return;
    }

    document.startViewTransition(() => {
      router.forward();
    });
  }, [router]);

  return {
    push,
    back,
    forward,
  };
}
