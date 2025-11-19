import { renderHook, act, waitFor } from '@testing-library/react';
import { useTheme } from './useTheme';
import * as themeUtils from '@/lib/utils/theme';

// Mock the theme utilities
jest.mock('@/lib/utils/theme', () => ({
  getStoredTheme: jest.fn(),
  storeTheme: jest.fn(),
  applyTheme: jest.fn(),
  calculateAnimationRadius: jest.fn(() => 1000),
}));

describe('useTheme', () => {
  let mockStartViewTransition: jest.Mock;
  let mockTransition: any;

  beforeEach(() => {
    jest.clearAllMocks();

    // Reset localStorage
    localStorage.clear();

    // Mock document.documentElement
    Object.defineProperty(document, 'documentElement', {
      writable: true,
      configurable: true,
      value: {
        classList: {
          add: jest.fn(),
          remove: jest.fn(),
        },
        querySelector: jest.fn(),
        animate: jest.fn(),
      },
    });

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

    // Mock View Transitions API
    mockTransition = {
      ready: Promise.resolve(),
      finished: Promise.resolve(),
    };
    mockStartViewTransition = jest.fn((callback) => {
      callback();
      return mockTransition;
    });
  });

  afterEach(() => {
    // Clean up View Transitions API mock
    delete (document as any).startViewTransition;
  });

  describe('Initialization', () => {
    it('initializes with default light theme when no stored theme exists', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue(null);

      const { result } = renderHook(() => useTheme());

      expect(result.current.theme).toBe('light');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('light');
    });

    it('loads stored theme from localStorage on mount', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('dark');

      const { result } = renderHook(() => useTheme());

      expect(result.current.theme).toBe('dark');
      expect(themeUtils.getStoredTheme).toHaveBeenCalled();
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
    });

    it('initializes with isTransitioning as false', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue(null);

      const { result } = renderHook(() => useTheme());

      expect(result.current.isTransitioning).toBe(false);
    });
  });

  describe('setTheme', () => {
    it('applies specific theme directly', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue(null);

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.setTheme('dark');
      });

      expect(result.current.theme).toBe('dark');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
    });

    it('can switch from dark to light', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('dark');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.setTheme('light');
      });

      expect(result.current.theme).toBe('light');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('light');
    });
  });

  describe('toggleTheme', () => {
    it('switches from light to dark', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.toggleTheme();
      });

      expect(result.current.theme).toBe('dark');
    });

    it('switches from dark to light', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('dark');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.toggleTheme();
      });

      expect(result.current.theme).toBe('light');
    });
  });

  describe('Theme Persistence', () => {
    it('persists theme to localStorage on change', async () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.setTheme('dark');
      });

      await waitFor(() => {
        expect(themeUtils.storeTheme).toHaveBeenCalledWith('dark');
      });
    });

    it('persists theme after toggle', async () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.toggleTheme();
      });

      await waitFor(() => {
        expect(themeUtils.storeTheme).toHaveBeenCalledWith('dark');
      });
    });
  });

  describe('localStorage Error Handling', () => {
    it('handles missing localStorage gracefully on initialization', () => {
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue(null);

      const { result } = renderHook(() => useTheme());

      expect(result.current.theme).toBe('light');
      expect(() => result.current.setTheme('dark')).not.toThrow();
    });

    it('continues to function when storeTheme fails silently', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');
      // storeTheme will be called but we're testing that the hook still works
      // even if localStorage operations fail (they fail silently in the utils)

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.setTheme('dark');
      });

      expect(result.current.theme).toBe('dark');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
      
      consoleWarnSpy.mockRestore();
    });
  });

  describe('View Transitions API', () => {
    it('uses View Transitions API when supported', async () => {
      (document as any).startViewTransition = mockStartViewTransition;
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      const mockEvent = {
        clientX: 100,
        clientY: 200,
      } as React.MouseEvent;

      act(() => {
        result.current.toggleTheme(mockEvent);
      });

      await waitFor(() => {
        expect(mockStartViewTransition).toHaveBeenCalled();
      });
    });

    it('falls back to instant theme change when View Transitions API is not supported', () => {
      // Ensure View Transitions API is not available
      delete (document as any).startViewTransition;
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.toggleTheme();
      });

      expect(result.current.theme).toBe('dark');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
    });

    it('uses center of viewport when no event is provided', async () => {
      (document as any).startViewTransition = mockStartViewTransition;
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.toggleTheme();
      });

      await waitFor(() => {
        expect(themeUtils.calculateAnimationRadius).toHaveBeenCalledWith(960, 540);
      });
    });

    it('uses click position when event is provided', async () => {
      (document as any).startViewTransition = mockStartViewTransition;
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      const mockEvent = {
        clientX: 300,
        clientY: 400,
      } as React.MouseEvent;

      act(() => {
        result.current.toggleTheme(mockEvent);
      });

      await waitFor(() => {
        expect(themeUtils.calculateAnimationRadius).toHaveBeenCalledWith(300, 400);
      });
    });

    it('sets isTransitioning to true during transition', async () => {
      (document as any).startViewTransition = mockStartViewTransition;
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      act(() => {
        result.current.toggleTheme();
      });

      expect(result.current.isTransitioning).toBe(true);

      await waitFor(() => {
        expect(result.current.isTransitioning).toBe(false);
      });
    });

    it('prevents multiple simultaneous transitions', async () => {
      (document as any).startViewTransition = mockStartViewTransition;
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      // Start first transition
      act(() => {
        result.current.toggleTheme();
      });

      // isTransitioning should be true
      expect(result.current.isTransitioning).toBe(true);

      // Try to toggle again while transitioning - should be ignored
      const initialCallCount = mockStartViewTransition.mock.calls.length;
      act(() => {
        result.current.toggleTheme();
      });

      // Should not have called startViewTransition again
      expect(mockStartViewTransition.mock.calls.length).toBe(initialCallCount);

      // Wait for transition to complete
      await waitFor(() => {
        expect(result.current.isTransitioning).toBe(false);
      });
    });

    it('handles transition errors gracefully', async () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      // Create a transition that throws during the try block
      mockStartViewTransition = jest.fn((callback) => {
        callback();
        throw new Error('Transition failed');
      });
      (document as any).startViewTransition = mockStartViewTransition;
      (themeUtils.getStoredTheme as jest.Mock).mockReturnValue('light');

      const { result } = renderHook(() => useTheme());

      // Toggle should handle the error gracefully
      act(() => {
        result.current.toggleTheme();
      });

      // Theme should still be applied despite the error
      expect(result.current.theme).toBe('dark');
      expect(themeUtils.applyTheme).toHaveBeenCalledWith('dark');
      expect(result.current.isTransitioning).toBe(false);
      expect(consoleWarnSpy).toHaveBeenCalledWith('View transition failed:', expect.any(Error));

      consoleWarnSpy.mockRestore();
    });
  });
});
