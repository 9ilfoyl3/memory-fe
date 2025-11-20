/**
 * SWR Configuration Provider
 * Sets up global SWR configuration for the entire application
 */

import { SWRConfig } from 'swr';
import type { ReactNode } from 'react';

interface SWRProviderProps {
  children: ReactNode;
}

/**
 * Global SWR configuration
 * Implements optimized stale-while-revalidate caching strategy
 * 
 * Requirements: 13.4 (SWR caching strategy)
 */
const swrConfig = {
  // Revalidation settings
  revalidateOnFocus: false, // Don't revalidate when window regains focus
  revalidateOnReconnect: true, // Revalidate when network reconnects
  revalidateIfStale: true, // Revalidate if data is stale
  
  // Deduplication - increased for better performance
  dedupingInterval: 5000, // Dedupe requests within 5 seconds
  
  // Focus throttling
  focusThrottleInterval: 10000, // Throttle focus revalidation to 10 seconds
  
  // Error retry
  errorRetryCount: 3, // Retry failed requests 3 times
  errorRetryInterval: 5000, // Wait 5 seconds between retries
  shouldRetryOnError: true,
  
  // Loading timeout
  loadingTimeout: 3000, // Show loading state after 3 seconds
  
  // Keep previous data while revalidating
  keepPreviousData: true,
  
  // Cache configuration
  provider: () => new Map(), // Use in-memory cache
  
  // Revalidation on mount
  revalidateOnMount: true,
  
  // Compare function to prevent unnecessary re-renders
  compare: (a: unknown, b: unknown) => {
    // Deep comparison for objects
    return JSON.stringify(a) === JSON.stringify(b);
  },
  
  // Error handler
  onError: (error: Error) => {
    console.error('[SWR Error]', error);
  },
  
  // Success handler (optional, for debugging)
  onSuccess: (_data: unknown, key: string) => {
    if (import.meta.env.DEV) {
      console.log('[SWR Success]', key);
    }
  },
  
  // Suspense mode for better loading states
  suspense: false, // Keep false to avoid conflicts with React.lazy
  
  // Fallback data
  fallback: {},
};

/**
 * SWR Provider Component
 * Wraps the application with SWR configuration
 */
export function SWRProvider({ children }: SWRProviderProps) {
  return <SWRConfig value={swrConfig}>{children}</SWRConfig>;
}
