/**
 * SWR Configuration Provider
 * Sets up global SWR configuration for the entire application
 */

'use client';

import { SWRConfig } from 'swr';
import { ReactNode } from 'react';

interface SWRProviderProps {
  children: ReactNode;
}

/**
 * Global SWR configuration
 * Implements stale-while-revalidate caching strategy
 */
const swrConfig = {
  // Revalidation settings
  revalidateOnFocus: false, // Don't revalidate when window regains focus
  revalidateOnReconnect: true, // Revalidate when network reconnects
  revalidateIfStale: true, // Revalidate if data is stale
  
  // Deduplication
  dedupingInterval: 2000, // Dedupe requests within 2 seconds
  
  // Focus throttling
  focusThrottleInterval: 5000, // Throttle focus revalidation to 5 seconds
  
  // Error retry
  errorRetryCount: 3, // Retry failed requests 3 times
  errorRetryInterval: 5000, // Wait 5 seconds between retries
  shouldRetryOnError: true,
  
  // Loading timeout
  loadingTimeout: 3000, // Show loading state after 3 seconds
  
  // Keep previous data while revalidating
  keepPreviousData: true,
  
  // Error handler
  onError: (error: Error) => {
    console.error('[SWR Error]', error);
  },
  
  // Success handler (optional, for debugging)
  onSuccess: (data: unknown, key: string) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[SWR Success]', key);
    }
  },
};

/**
 * SWR Provider Component
 * Wraps the application with SWR configuration
 */
export function SWRProvider({ children }: SWRProviderProps) {
  return <SWRConfig value={swrConfig}>{children}</SWRConfig>;
}
