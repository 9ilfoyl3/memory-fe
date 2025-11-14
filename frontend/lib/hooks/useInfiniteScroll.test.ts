import { renderHook, act } from '@testing-library/react';
import { useInfiniteScroll } from './useInfiniteScroll';

describe('useInfiniteScroll', () => {
  const mockOnLoadMore = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset scroll position
    Object.defineProperty(document.documentElement, 'scrollTop', {
      writable: true,
      configurable: true,
      value: 0,
    });
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      writable: true,
      configurable: true,
      value: 2000,
    });
    Object.defineProperty(document.documentElement, 'clientHeight', {
      writable: true,
      configurable: true,
      value: 800,
    });
  });

  it('returns isBottom as false initially', () => {
    const { result } = renderHook(() =>
      useInfiniteScroll({
        onLoadMore: mockOnLoadMore,
        hasMore: true,
        loading: false,
      })
    );

    expect(result.current.isBottom).toBe(false);
  });

  it('calls onLoadMore when scrolled to bottom', () => {
    const { result } = renderHook(() =>
      useInfiniteScroll({
        onLoadMore: mockOnLoadMore,
        hasMore: true,
        loading: false,
        threshold: 200,
      })
    );

    // Simulate scroll to bottom
    act(() => {
      Object.defineProperty(document.documentElement, 'scrollTop', {
        writable: true,
        configurable: true,
        value: 1000, // scrollHeight (2000) - clientHeight (800) - threshold (200) = 1000
      });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(mockOnLoadMore).toHaveBeenCalledTimes(1);
    expect(result.current.isBottom).toBe(true);
  });

  it('does not call onLoadMore when hasMore is false', () => {
    renderHook(() =>
      useInfiniteScroll({
        onLoadMore: mockOnLoadMore,
        hasMore: false,
        loading: false,
        threshold: 200,
      })
    );

    act(() => {
      Object.defineProperty(document.documentElement, 'scrollTop', {
        writable: true,
        configurable: true,
        value: 1000,
      });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(mockOnLoadMore).not.toHaveBeenCalled();
  });

  it('does not call onLoadMore when loading is true', () => {
    renderHook(() =>
      useInfiniteScroll({
        onLoadMore: mockOnLoadMore,
        hasMore: true,
        loading: true,
        threshold: 200,
      })
    );

    act(() => {
      Object.defineProperty(document.documentElement, 'scrollTop', {
        writable: true,
        configurable: true,
        value: 1000,
      });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(mockOnLoadMore).not.toHaveBeenCalled();
  });

  it('respects custom threshold value', () => {
    renderHook(() =>
      useInfiniteScroll({
        onLoadMore: mockOnLoadMore,
        hasMore: true,
        loading: false,
        threshold: 100,
      })
    );

    // Scroll to position that would trigger with threshold 200 but not 100
    act(() => {
      Object.defineProperty(document.documentElement, 'scrollTop', {
        writable: true,
        configurable: true,
        value: 1050, // Distance from bottom: 2000 - 1050 - 800 = 150
      });
      window.dispatchEvent(new Event('scroll'));
    });

    // Should not trigger because distance (150) > threshold (100)
    expect(mockOnLoadMore).not.toHaveBeenCalled();

    // Now scroll closer
    act(() => {
      Object.defineProperty(document.documentElement, 'scrollTop', {
        writable: true,
        configurable: true,
        value: 1950, // Distance from bottom: 2000 - 1950 - 800 = -750 (past bottom)
      });
      window.dispatchEvent(new Event('scroll'));
    });

    // Should trigger because we're at the bottom
    expect(mockOnLoadMore).toHaveBeenCalledTimes(1);
  });

  it('updates isBottom state correctly', () => {
    const { result } = renderHook(() =>
      useInfiniteScroll({
        onLoadMore: mockOnLoadMore,
        hasMore: true,
        loading: false,
        threshold: 200,
      })
    );

    expect(result.current.isBottom).toBe(false);

    // Scroll to bottom
    act(() => {
      Object.defineProperty(document.documentElement, 'scrollTop', {
        writable: true,
        configurable: true,
        value: 1000,
      });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(result.current.isBottom).toBe(true);

    // Scroll back up
    act(() => {
      Object.defineProperty(document.documentElement, 'scrollTop', {
        writable: true,
        configurable: true,
        value: 0,
      });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(result.current.isBottom).toBe(false);
  });

  it('cleans up event listener on unmount', () => {
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

    const { unmount } = renderHook(() =>
      useInfiniteScroll({
        onLoadMore: mockOnLoadMore,
        hasMore: true,
        loading: false,
      })
    );

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    removeEventListenerSpy.mockRestore();
  });
});
