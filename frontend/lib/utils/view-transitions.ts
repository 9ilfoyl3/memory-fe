/**
 * View Transitions API utilities
 * Provides helper functions for working with the View Transitions API
 * with proper browser support detection and fallback handling
 */

/**
 * Extended Document interface with View Transitions API support
 * Uses the browser's built-in ViewTransition type
 */
interface DocumentWithViewTransition {
  startViewTransition(callback: () => void | Promise<void>): ViewTransition;
}

/**
 * Check if the browser supports the View Transitions API
 * 
 * @returns {boolean} True if View Transitions API is supported, false otherwise
 * 
 * @example
 * ```typescript
 * if (isViewTransitionSupported()) {
 *   // Use View Transitions
 * } else {
 *   // Use fallback animation
 * }
 * ```
 */
export function isViewTransitionSupported(): boolean {
  return typeof document !== 'undefined' && 'startViewTransition' in document;
}

/**
 * Execute a navigation or state change with View Transition animation
 * If the browser doesn't support View Transitions, falls back to executing the callback directly
 * 
 * @param {() => void | Promise<void>} callback - The function to execute during the transition
 * @param {() => void} [fallback] - Optional fallback function to execute if View Transitions are not supported
 * @returns {Promise<void>} Promise that resolves when the transition is complete
 * 
 * @example
 * ```typescript
 * // Basic usage with router navigation
 * await navigateWithTransition(() => {
 *   router.push('/photos/123');
 * });
 * 
 * // With custom fallback
 * await navigateWithTransition(
 *   () => router.push('/photos/123'),
 *   () => {
 *     // Custom fallback animation
 *     console.log('View Transitions not supported, using fallback');
 *   }
 * );
 * ```
 */
export async function navigateWithTransition(
  callback: () => void | Promise<void>,
  fallback?: () => void
): Promise<void> {
  if (isViewTransitionSupported()) {
    const doc = document as unknown as DocumentWithViewTransition;
    const transition = doc.startViewTransition(callback);
    
    try {
      await transition.finished;
    } catch (error) {
      // Transition was skipped or failed, but that's okay
      console.warn('View transition failed or was skipped:', error);
    }
  } else {
    // Browser doesn't support View Transitions
    if (fallback) {
      fallback();
    } else {
      // Execute callback directly as fallback
      await callback();
    }
  }
}

/**
 * Start a View Transition and return the transition object for manual control
 * Returns null if View Transitions are not supported
 * 
 * @param {() => void | Promise<void>} callback - The function to execute during the transition
 * @returns {ViewTransition | null} The ViewTransition object or null if not supported
 * 
 * @example
 * ```typescript
 * const transition = startViewTransition(() => {
 *   setSelectedPhoto(photo);
 * });
 * 
 * if (transition) {
 *   transition.ready.then(() => {
 *     console.log('Transition started');
 *   });
 *   
 *   transition.finished.then(() => {
 *     console.log('Transition completed');
 *   });
 * }
 * ```
 */
export function startViewTransition(
  callback: () => void | Promise<void>
): ViewTransition | null {
  if (isViewTransitionSupported()) {
    const doc = document as unknown as DocumentWithViewTransition;
    return doc.startViewTransition(callback);
  }
  
  // Not supported, execute callback directly and return null
  callback();
  return null;
}
