/**
 * Custom hook for infinite scroll functionality
 * Monitors scroll position and triggers callback when user reaches bottom
 */

import { useEffect, useState, useCallback } from 'react';

export interface UseInfiniteScrollOptions {
  /**
   * Callback function to execute when bottom is reached
   */
  onLoadMore: () => void;
  
  /**
   * Whether there are more items to load
   * If false, the hook will not trigger onLoadMore
   */
  hasMore: boolean;
  
  /**
   * Whether data is currently being loaded
   * Prevents multiple simultaneous load requests
   */
  loading: boolean;
  
  /**
   * Distance from bottom (in pixels) to trigger load
   * @default 200
   */
  threshold?: number;
  
  /**
   * Root element to observe (defaults to window)
   * Useful for scrollable containers
   */
  root?: HTMLElement | null;
}

export interface UseInfiniteScrollReturn {
  /**
   * Whether the user has scrolled to the bottom
   */
  isBottom: boolean;
}

/**
 * Hook to detect when user scrolls to bottom of page/container
 * Automatically triggers onLoadMore callback when threshold is reached
 * 
 * @example
 * ```tsx
 * const { isBottom } = useInfiniteScroll({
 *   onLoadMore: fetchMorePhotos,
 *   hasMore: true,
 *   loading: false,
 *   threshold: 300
 * });
 * ```
 */
export function useInfiniteScroll({
  onLoadMore,
  hasMore,
  loading,
  threshold = 200,
  root = null,
}: UseInfiniteScrollOptions): UseInfiniteScrollReturn {
  const [isBottom, setIsBottom] = useState(false);

  const handleScroll = useCallback(() => {
    // Use window or custom root element
    const scrollElement = root || window;
    const documentElement = document.documentElement;

    let scrollTop: number;
    let scrollHeight: number;
    let clientHeight: number;

    if (root) {
      // Custom scrollable container
      scrollTop = root.scrollTop;
      scrollHeight = root.scrollHeight;
      clientHeight = root.clientHeight;
    } else {
      // Window scroll
      scrollTop = documentElement.scrollTop || document.body.scrollTop;
      scrollHeight = documentElement.scrollHeight || document.body.scrollHeight;
      clientHeight = documentElement.clientHeight || window.innerHeight;
    }

    // Calculate distance from bottom
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
    
    // Check if we've reached the threshold
    const reachedBottom = distanceFromBottom <= threshold;
    
    setIsBottom(reachedBottom);

    // Trigger load more if conditions are met
    if (reachedBottom && hasMore && !loading) {
      onLoadMore();
    }
  }, [root, threshold, hasMore, loading, onLoadMore]);

  useEffect(() => {
    // Determine which element to attach listener to
    const scrollElement = root || window;

    // Attach scroll listener
    scrollElement.addEventListener('scroll', handleScroll);
    
    // Also check on mount and when dependencies change
    handleScroll();

    // Cleanup
    return () => {
      scrollElement.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll, root]);

  return { isBottom };
}
