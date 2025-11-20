/**
 * Tests for theme utility functions
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getStoredTheme,
  storeTheme,
  applyTheme,
  calculateAnimationRadius,
} from '../theme';

describe('theme utilities', () => {
  beforeEach(() => {
    // Clear localStorage
    localStorage.clear();
    // Reset document classes
    document.documentElement.className = '';
    // Clear console warnings
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getStoredTheme', () => {
    it('should return stored light theme', () => {
      localStorage.setItem('theme', 'light');
      expect(getStoredTheme()).toBe('light');
    });

    it('should return stored dark theme', () => {
      localStorage.setItem('theme', 'dark');
      expect(getStoredTheme()).toBe('dark');
    });

    it('should return null when no theme is stored', () => {
      expect(getStoredTheme()).toBeNull();
    });

    it('should return null for invalid theme values', () => {
      localStorage.setItem('theme', 'invalid');
      expect(getStoredTheme()).toBeNull();
    });

    it('should handle localStorage errors gracefully', () => {
      // Mock localStorage.getItem to throw an error
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('localStorage error');
      });

      expect(getStoredTheme()).toBeNull();
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to read theme from localStorage:',
        expect.any(Error)
      );
    });
  });

  describe('storeTheme', () => {
    it('should store light theme', () => {
      storeTheme('light');
      expect(localStorage.getItem('theme')).toBe('light');
    });

    it('should store dark theme', () => {
      storeTheme('dark');
      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('should overwrite existing theme', () => {
      storeTheme('light');
      expect(localStorage.getItem('theme')).toBe('light');
      
      storeTheme('dark');
      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('should handle localStorage errors gracefully', () => {
      // Mock localStorage.setItem to throw an error
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('localStorage error');
      });

      storeTheme('dark');
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to store theme in localStorage:',
        expect.any(Error)
      );
    });
  });

  describe('applyTheme', () => {
    it('should add dark class for dark theme', () => {
      applyTheme('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should remove dark class for light theme', () => {
      document.documentElement.classList.add('dark');
      applyTheme('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('should handle multiple calls correctly', () => {
      applyTheme('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      
      applyTheme('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      
      applyTheme('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  describe('calculateAnimationRadius', () => {
    beforeEach(() => {
      // Mock window dimensions
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1080,
      });
    });

    it('should calculate radius from top-left corner', () => {
      const radius = calculateAnimationRadius(0, 0);
      // Distance to bottom-right corner
      const expected = Math.hypot(1920, 1080);
      expect(radius).toBe(expected);
    });

    it('should calculate radius from center', () => {
      const radius = calculateAnimationRadius(960, 540);
      // Distance to any corner (all equidistant from center)
      const expected = Math.hypot(960, 540);
      expect(radius).toBe(expected);
    });

    it('should calculate radius from bottom-right corner', () => {
      const radius = calculateAnimationRadius(1920, 1080);
      // Distance to top-left corner
      const expected = Math.hypot(1920, 1080);
      expect(radius).toBe(expected);
    });

    it('should calculate radius from arbitrary position', () => {
      const x = 500;
      const y = 300;
      const radius = calculateAnimationRadius(x, y);
      
      // Calculate expected radius
      const maxX = Math.max(x, 1920 - x);
      const maxY = Math.max(y, 1080 - y);
      const expected = Math.hypot(maxX, maxY);
      
      expect(radius).toBe(expected);
    });

    it('should always return positive radius', () => {
      const radius1 = calculateAnimationRadius(-100, -100);
      const radius2 = calculateAnimationRadius(2000, 2000);
      
      expect(radius1).toBeGreaterThan(0);
      expect(radius2).toBeGreaterThan(0);
    });

    it('should handle edge cases', () => {
      // Top-left corner
      expect(calculateAnimationRadius(0, 0)).toBeGreaterThan(0);
      
      // Top-right corner
      expect(calculateAnimationRadius(1920, 0)).toBeGreaterThan(0);
      
      // Bottom-left corner
      expect(calculateAnimationRadius(0, 1080)).toBeGreaterThan(0);
      
      // Bottom-right corner
      expect(calculateAnimationRadius(1920, 1080)).toBeGreaterThan(0);
    });
  });
});
