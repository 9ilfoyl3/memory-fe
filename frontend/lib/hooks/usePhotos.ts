/**
 * Custom hooks for photo data fetching with SWR caching
 * Implements stale-while-revalidate strategy for optimal performance
 */

import useSWR, { SWRConfiguration } from 'swr';
import useSWRInfinite, { SWRInfiniteConfiguration } from 'swr/infinite';
import { photosApi } from '@/lib/api/photos';
import type { Photo, PaginatedResponse, PhotoQueryParams } from '@/types/photo';

/**
 * Default SWR configuration
 * Implements stale-while-revalidate caching strategy
 */
const defaultConfig: SWRConfiguration = {
  revalidateOnFocus: false, // Don't revalidate when window regains focus
  revalidateOnReconnect: true, // Revalidate when network reconnects
  dedupingInterval: 2000, // Dedupe requests within 2 seconds
  focusThrottleInterval: 5000, // Throttle focus revalidation to 5 seconds
  errorRetryCount: 3, // Retry failed requests 3 times
  errorRetryInterval: 5000, // Wait 5 seconds between retries
};

/**
 * Hook to fetch paginated photos with caching
 * @param params - Query parameters for pagination and sorting
 * @param config - Optional SWR configuration overrides
 * @returns SWR response with photos data, loading state, and error
 */
export function usePhotos(
  params?: PhotoQueryParams,
  config?: SWRConfiguration
) {
  const key = params ? ['photos', params] : null;
  
  const { data, error, isLoading, mutate } = useSWR<PaginatedResponse<Photo>>(
    key,
    () => photosApi.getPhotos(params),
    { ...defaultConfig, ...config }
  );

  return {
    photos: data?.data || [],
    meta: data?.meta,
    isLoading,
    isError: !!error,
    error,
    mutate, // Allows manual revalidation
  };
}

/**
 * Hook to fetch a single photo by ID with caching
 * @param id - Photo ID
 * @param config - Optional SWR configuration overrides
 * @returns SWR response with photo data, loading state, and error
 */
export function usePhoto(id: string | null, config?: SWRConfiguration) {
  const key = id ? ['photo', id] : null;
  
  const { data, error, isLoading, mutate } = useSWR<Photo>(
    key,
    () => photosApi.getPhotoById(id!),
    { ...defaultConfig, ...config }
  );

  return {
    photo: data,
    isLoading,
    isError: !!error,
    error,
    mutate,
  };
}

/**
 * Hook for infinite scroll with caching
 * Automatically handles pagination and data concatenation
 * @param params - Base query parameters (sortBy, order)
 * @param config - Optional SWR infinite configuration overrides
 * @returns SWR infinite response with photos, loading states, and pagination controls
 */
export function useInfinitePhotos(
  params?: Omit<PhotoQueryParams, 'page'>,
  config?: SWRInfiniteConfiguration
) {
  const getKey = (pageIndex: number, previousPageData: PaginatedResponse<Photo> | null) => {
    // Reached the end
    if (previousPageData && !previousPageData.data.length) return null;
    
    // First page, no previous data
    if (pageIndex === 0) {
      return ['photos', { ...params, page: 1 }];
    }
    
    // Add the page to the API endpoint
    return ['photos', { ...params, page: pageIndex + 1 }];
  };

  const { data, error, size, setSize, isLoading, isValidating, mutate } = useSWRInfinite<
    PaginatedResponse<Photo>
  >(
    getKey,
    ([, params]) => photosApi.getPhotos(params as PhotoQueryParams),
    {
      ...defaultConfig,
      revalidateFirstPage: false, // Don't revalidate first page on every load
      ...config,
    }
  );

  // Flatten all pages into a single array
  const photos = data ? data.flatMap((page) => page.data) : [];
  
  // Check if we've reached the end
  const isReachingEnd = data && data[data.length - 1]?.data.length === 0;
  const hasMore = !isReachingEnd && (data?.[0]?.meta ? size < data[0].meta.totalPages : true);

  // Loading states
  const isLoadingInitialData = !data && !error;
  const isLoadingMore =
    isLoadingInitialData ||
    (size > 0 && data && typeof data[size - 1] === 'undefined');

  return {
    photos,
    meta: data?.[0]?.meta,
    isLoading: isLoadingInitialData,
    isLoadingMore,
    isValidating,
    isError: !!error,
    error,
    hasMore,
    loadMore: () => setSize(size + 1),
    refresh: () => mutate(),
    size,
  };
}

/**
 * Hook to prefetch photos for better performance
 * Useful for preloading data before navigation
 * @param params - Query parameters
 */
export function usePrefetchPhotos(params?: PhotoQueryParams) {
  const key = params ? ['photos', params] : null;
  
  useSWR(
    key,
    () => photosApi.getPhotos(params),
    {
      ...defaultConfig,
      revalidateOnMount: false, // Don't fetch on mount, only prefetch
    }
  );
}

/**
 * Hook to prefetch a single photo
 * @param id - Photo ID to prefetch
 */
export function usePrefetchPhoto(id: string | null) {
  const key = id ? ['photo', id] : null;
  
  useSWR(
    key,
    () => photosApi.getPhotoById(id!),
    {
      ...defaultConfig,
      revalidateOnMount: false,
    }
  );
}
