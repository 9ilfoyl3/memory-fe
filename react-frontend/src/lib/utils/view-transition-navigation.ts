/**
 * Utility functions for View Transitions with React Router navigation
 * Adapted from Next.js version to work with React Router
 */

/**
 * Navigate with view transition
 * This function wraps React Router navigation with View Transitions API
 */
export function navigateWithTransition(
  href: string,
  onNavigate: () => void
): void {
  // Check if View Transitions API is supported
  if (!document.startViewTransition) {
    console.log('View Transitions not supported, using regular navigation');
    onNavigate();
    return;
  }

  console.log('Starting view transition for:', href);

  // Start the view transition
  const transition = document.startViewTransition(() => {
    onNavigate();
  });

  transition.ready.then(() => {
    console.log('View transition ready');
  });

  transition.finished.then(() => {
    console.log('View transition finished');
  }).catch((error) => {
    console.error('View transition error:', error);
  });
}

/**
 * Set view transition name for an element
 * This ensures the element participates in view transitions
 */
export function setViewTransitionName(
  element: HTMLElement | null,
  name: string
): void {
  if (!element) return;
  
  // Set via style attribute (most reliable method)
  element.style.viewTransitionName = name;
  
  console.log(`Set view-transition-name: ${name} on`, element);
}

/**
 * Clear view transition name from an element
 */
export function clearViewTransitionName(element: HTMLElement | null): void {
  if (!element) return;
  element.style.viewTransitionName = 'none';
}
