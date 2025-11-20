/**
 * Tests for useTheme hook
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from '../useTheme';
import * as themeUtils from '@/lib/utils/theme';

// Mock the theme utilities
vi.mock('@/lib/utils/theme', () => ({
  getStoredTheme: vi.fn(),
  storeTheme: vi.fn(),
  applyTheme: vi.fn(),
  calculateAnimationRadius: vi.fn(() => 1000),
}));

// Mock document.startViewTransition
const mockStartViewTransition = vi.fn((callback: () => void) => {
  callback();
  return {
    finished: Promise.resolve(),
  };
});

describe('useTheme', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset document.documentElement.classList
    document.documentElement.className = '';
    // Mock startViewTransition
    (document as any).startViewTransition = mockStartViewTransition;
  });

  afterEach(() => {
    delete (document as any).startViewTransition;
  });

  describe('initialization', () => {
    it('should initialize with light theme by default', async () => {
      vi.mocked(themeUtils.getStoredTheme).mockReturnValue(null);
      
      const { result } = renderHook(() => useTheme());
      
      // Wait for the microtask to complete
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(result.current.theme).toBe('light');
    });

    it('should initialize with stored theme from localStorage', async () => {
      vi.mocked(themeUtils.getStoredTheme).mockReturnValue('dark');
      document.documentElement.classList.add('dark');
      
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(result.current.theme).toBe('dark');
    });

    it('should sync with DOM dark class if present', async () => {
      vi.mocked(themeUtils.getStoredTheme).mockReturnValue('light');
      document.documentElement.classList.add('dark');
      
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(result.current.theme).toBe('dark');
    });
  });

  describe('setTheme', () => {
    it('should set theme directly without animation', async () => {
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      act(() => {
        result.current.setTheme('dark');
      });
      
      expect(result.current.theme).toBe('dark');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
    });
  });

  describe('toggleTheme', () => {
    it('should toggle from light to dark', async () => {
      vi.mocked(themeUtils.getStoredTheme).mockReturnValue('light');
      
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      await act(async () => {
        result.current.toggleTheme();
      });
      
      expect(result.current.theme).toBe('dark');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
    });

    it('should toggle from dark to light', async () => {
      vi.mocked(themeUtils.getStoredTheme).mockReturnValue('dark');
      document.documentElement.classList.add('dark');
      
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      await act(async () => {
        result.current.toggleTheme();
      });
      
      expect(result.current.theme).toBe('light');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('light');
    });

    it('should use View Transitions API when available', async () => {
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      await act(async () => {
        result.current.toggleTheme();
      });
      
      expect(mockStartViewTransition).toHaveBeenCalled();
    });

    it('should fall back to instant change when View Transitions API is not available', async () => {
      // Remove View Transitions API before creating the hook
      const originalStartViewTransition = (document as any).startViewTransition;
      delete (document as any).startViewTransition;
      
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      await act(async () => {
        result.current.toggleTheme();
      });
      
      // Wait for the next tick to ensure state update completes
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      expect(result.current.theme).toBe('dark');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
      
      // Restore the original function
      (document as unknown).startViewTransition = originalStartViewTransition;
    });

    it('should prevent multiple simultaneous transitions', async () => {
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      // Start first transition
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.isTransitioning).toBe(true);
      
      // Try to start second transition while first is in progress
      const initialTheme = result.current.theme;
      act(() => {
        result.current.toggleTheme();
      });
      
      // Theme should not change
      expect(result.current.theme).toBe(initialTheme);
    });

    it('should use click position for animation origin', async () => {
      const mockEvent = {
        clientX: 100,
        clientY: 200,
      } as React.MouseEvent;
      
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      await act(async () => {
        result.current.toggleTheme(mockEvent);
      });
      
      expect(themeUtils.calculateAnimationRadius).toHaveBeenCalledWith(100, 200);
    });

    it('should use viewport center when no event provided', async () => {
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      await act(async () => {
        result.current.toggleTheme();
      });
      
      expect(themeUtils.calculateAnimationRadius).toHaveBeenCalledWith(
        window.innerWidth / 2,
        window.innerHeight / 2
      );
    });
  });

  describe('persistence', () => {
    it('should persist theme changes to localStorage', async () => {
      vi.mocked(themeUtils.getStoredTheme).mockReturnValue('light');
      
      const { result } = renderHook(() => useTheme());
      
      await act(async () => {
        await Promise.resolve();
      });
      
      await act(async () => {
        result.current.toggleTheme();
      });
      
      // Wait for the effect to run
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(themeUtils.storeTheme).toHaveBeenCalledWith('dark');
    });
  });
});
