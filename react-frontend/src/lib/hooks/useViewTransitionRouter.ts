/**
 * Custom hook for React Router with View Transitions API support
 * Intercepts navigation to apply view transitions
 */

import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';

interface ViewTransitionRouter {
  push: (href: string) => void;
  back: () => void;
  forward: () => void;
}

/**
 * Hook that wraps React Router's navigate with View Transitions API support
 * 
 * @example
 * ```tsx
 * const router = useViewTransitionRouter();
 * router.push('/photos/123'); // Will use view transition if supported
 * ```
 */
export function useViewTransitionRouter(): ViewTransitionRouter {
  const navigate = useNavigate();

  const push = useCallback(
    (href: string) => {
      // Check if View Transitions API is supported
      if (!document.startViewTransition) {
        navigate(href);
        return;
      }

      // Use View Transitions API
      document.startViewTransition(() => {
        navigate(href);
      });
    },
    [navigate]
  );

  const back = useCallback(() => {
    if (!document.startViewTransition) {
      navigate(-1);
      return;
    }

    document.startViewTransition(() => {
      navigate(-1);
    });
  }, [navigate]);

  const forward = useCallback(() => {
    if (!document.startViewTransition) {
      navigate(1);
      return;
    }

    document.startViewTransition(() => {
      navigate(1);
    });
  }, [navigate]);

  return {
    push,
    back,
    forward,
  };
}
