/**
 * Custom hook for tracking image loading progress
 * Uses XMLHttpRequest to monitor download progress
 */

import { useState, useEffect, useCallback } from 'react';

interface ImageLoadProgress {
  loaded: number;
  total: number;
  percentage: number;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook to track image loading progress
 * 
 * @param url - Image URL to load
 * @param enabled - Whether to start loading
 * @returns Progress information
 * 
 * @example
 * ```tsx
 * const { percentage, isLoading } = useImageLoadProgress(imageUrl, true);
 * {isLoading && <div>Loading: {percentage}%</div>}
 * ```
 */
export function useImageLoadProgress(
  url: string | null | undefined,
  enabled: boolean = true
): ImageLoadProgress {
  const [progress, setProgress] = useState<ImageLoadProgress>({
    loaded: 0,
    total: 0,
    percentage: 0,
    isLoading: false,
    error: null,
  });

  useEffect(() => {
    if (!url || !enabled) {
      return;
    }

    // Reset progress
    setProgress({
      loaded: 0,
      total: 0,
      percentage: 0,
      isLoading: true,
      error: null,
    });

    const xhr = new XMLHttpRequest();
    
    // Track download progress
    xhr.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        const percentage = Math.round((event.loaded / event.total) * 100);
        setProgress({
          loaded: event.loaded,
          total: event.total,
          percentage,
          isLoading: true,
          error: null,
        });
      }
    });

    // Handle completion
    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        setProgress({
          loaded: xhr.response.size || 0,
          total: xhr.response.size || 0,
          percentage: 100,
          isLoading: false,
          error: null,
        });
      } else {
        setProgress((prev) => ({
          ...prev,
          isLoading: false,
          error: `Failed to load image: ${xhr.status}`,
        }));
      }
    });

    // Handle errors
    xhr.addEventListener('error', () => {
      setProgress((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Network error while loading image',
      }));
    });

    // Handle abort
    xhr.addEventListener('abort', () => {
      setProgress((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Image loading aborted',
      }));
    });

    // Start loading
    xhr.open('GET', url);
    xhr.responseType = 'blob';
    xhr.send();

    // Cleanup
    return () => {
      if (xhr.readyState !== XMLHttpRequest.DONE) {
        xhr.abort();
      }
    };
  }, [url, enabled]);

  return progress;
}

/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}
