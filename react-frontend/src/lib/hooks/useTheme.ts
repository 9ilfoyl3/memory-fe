/**
 * Custom hook for theme management with animated transitions
 * Provides theme state, toggle functionality, and circular expansion animations
 */

import { useState, useEffect, useCallback } from 'react';
import {
  type Theme,
  getStoredTheme,
  storeTheme,
  applyTheme,
  calculateAnimationRadius,
} from '@/lib/utils/theme';

export interface UseThemeReturn {
  theme: Theme;
  toggleTheme: (event?: React.MouseEvent) => void;
  setTheme: (theme: Theme) => void;
  isTransitioning: boolean;
}

/**
 * Check if View Transitions API is supported
 */
function isViewTransitionSupported(): boolean {
  return typeof document !== 'undefined' && 'startViewTransition' in document;
}

/**
 * Hook for managing theme with animated transitions
 * Handles theme state, persistence, and View Transitions API integration
 */
export function useTheme(): UseThemeReturn {
  const [theme, setThemeState] = useState<Theme>('light');
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Initialize theme from DOM and localStorage on mount
  useEffect(() => {
    // Check if dark class is already applied (by blocking script)
    const isDarkApplied = document.documentElement.classList.contains('dark');
    const storedTheme = getStoredTheme();
    
    // Determine initial theme: prioritize what's already in DOM
    const initialTheme = isDarkApplied ? 'dark' : (storedTheme || 'light');
    
    // Use a microtask to avoid synchronous setState in effect
    Promise.resolve().then(() => {
      setThemeState(initialTheme);
      
      // Sync DOM with determined theme if needed
      if (initialTheme === 'dark' && !isDarkApplied) {
        document.documentElement.classList.add('dark');
      } else if (initialTheme === 'light' && isDarkApplied) {
        document.documentElement.classList.remove('dark');
      }
    });
  }, []);

  // Persist theme changes to localStorage (but skip initial mount)
  useEffect(() => {
    const storedTheme = getStoredTheme();
    if (storedTheme !== theme) {
      storeTheme(theme);
    }
  }, [theme]);

  /**
   * Set theme directly without animation
   * @param newTheme - The theme to apply
   */
  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
  }, []);

  /**
   * Toggle theme with circular expansion animation
   * @param event - Optional mouse event to get click position for animation origin
   */
  const toggleTheme = useCallback(
    (event?: React.MouseEvent) => {
      // Prevent multiple simultaneous transitions
      if (isTransitioning) {
        return;
      }

      const newTheme: Theme = theme === 'light' ? 'dark' : 'light';

      // If View Transitions API is not supported, fall back to instant change
      if (!isViewTransitionSupported()) {
        setThemeState(newTheme);
        applyTheme(newTheme);
        return;
      }

      // Get click position for animation origin
      const x = event?.clientX ?? window.innerWidth / 2;
      const y = event?.clientY ?? window.innerHeight / 2;

      // Calculate radius to cover entire viewport from click position
      const radius = calculateAnimationRadius(x, y);

      setIsTransitioning(true);

      try {
        // Determine if we're switching to dark mode (check before transition)
        const isDark = newTheme === 'dark';

        // Create dynamic style for the animation
        const styleId = 'theme-transition-style';
        let styleEl = document.getElementById(styleId) as HTMLStyleElement;
        if (!styleEl) {
          styleEl = document.createElement('style');
          styleEl.id = styleId;
          document.head.appendChild(styleEl);
        }

        // Define the animation CSS
        const clipPathStart = `circle(0% at ${x}px ${y}px)`;
        const clipPathEnd = `circle(${radius}px at ${x}px ${y}px)`;
        
        styleEl.textContent = `
          ::view-transition-old(root) {
            animation: ${isDark ? 'none' : 'theme-transition-out 0.5s ease-in-out'};
            z-index: ${isDark ? '1' : '999'};
          }
          ::view-transition-new(root) {
            animation: ${isDark ? 'theme-transition-in 0.5s ease-in-out' : 'none'};
            z-index: ${isDark ? '999' : '1'};
          }
          @keyframes theme-transition-in {
            from {
              clip-path: ${clipPathStart};
            }
            to {
              clip-path: ${clipPathEnd};
            }
          }
          @keyframes theme-transition-out {
            from {
              clip-path: ${clipPathEnd};
            }
            to {
              clip-path: ${clipPathStart};
            }
          }
        `;

        // Start view transition
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const transition = (document as any).startViewTransition(() => {
          setThemeState(newTheme);
          applyTheme(newTheme);
        });

        // Reset transitioning state when done
        transition.finished.finally(() => {
          setIsTransitioning(false);
          // Clean up the style element after animation
          setTimeout(() => {
            styleEl?.remove();
          }, 600);
        });
      } catch (error) {
        // If transition fails, ensure theme is still applied
        console.warn('View transition failed:', error);
        setThemeState(newTheme);
        applyTheme(newTheme);
        setIsTransitioning(false);
      }
    },
    [theme, isTransitioning]
  );

  return {
    theme,
    toggleTheme,
    setTheme,
    isTransitioning,
  };
}
