'use client';

import { useEffect } from 'react';

/**
 * Provider component that enables View Transitions API for Next.js navigation
 * This component intercepts Next.js navigation events and wraps them with view transitions
 */
export function ViewTransitionsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Check if View Transitions API is supported
    if (!('startViewTransition' in document)) {
      console.log('View Transitions API not supported');
      return;
    }

    console.log('View Transitions API enabled');

    // Intercept link clicks to use view transitions
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a');

      // Only handle internal links
      if (!link || !link.href || link.target === '_blank') {
        return;
      }

      // Check if it's an internal link
      const url = new URL(link.href);
      if (url.origin !== window.location.origin) {
        return;
      }

      // Prevent default navigation
      e.preventDefault();

      // Use view transition for navigation
      document.startViewTransition(() => {
        window.history.pushState({}, '', link.href);
        // Trigger Next.js navigation
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
    };

    // Handle browser back/forward buttons
    const handlePopState = (e: PopStateEvent) => {
      if (!document.startViewTransition) {
        return;
      }

      document.startViewTransition(() => {
        // Next.js will handle the actual navigation
      });
    };

    document.addEventListener('click', handleClick);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.removeEventListener('click', handleClick);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  return <>{children}</>;
}
