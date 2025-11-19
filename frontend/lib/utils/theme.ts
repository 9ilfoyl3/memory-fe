/**
 * Theme utility functions for managing light/dark mode
 */

export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/**
 * Get stored theme preference from localStorage
 * @returns The stored theme or null if not found
 */
export function getStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return null;
  } catch (error) {
    console.warn('Failed to read theme from localStorage:', error);
    return null;
  }
}

/**
 * Store theme preference in localStorage
 * @param theme - The theme to store
 */
export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.warn('Failed to store theme in localStorage:', error);
  }
}

/**
 * Apply theme to document root by adding/removing dark class
 * @param theme - The theme to apply
 */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

/**
 * Calculate the radius needed for a circular animation to cover the entire viewport
 * from a given click position
 * @param x - The x coordinate of the click position
 * @param y - The y coordinate of the click position
 * @returns The radius in pixels
 */
export function calculateAnimationRadius(x: number, y: number): number {
  // Calculate distance to the farthest corner from the click position
  // This ensures the circle will cover the entire viewport
  const maxX = Math.max(x, window.innerWidth - x);
  const maxY = Math.max(y, window.innerHeight - y);
  
  // Use Pythagorean theorem to get the diagonal distance
  return Math.hypot(maxX, maxY);
}
