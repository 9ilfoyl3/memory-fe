/**
 * useAdjacentPhotoPreload Hook
 * 
 * Preloads adjacent photos (previous and next) for faster navigation.
 * This improves perceived performance when users navigate between photos.
 * 
 * Requirements: 13.3 (Preload adjacent photos)
 * 
 * @example
 * ```tsx
 * const { preloadPhoto, preloadAdjacentPhotos } = useAdjacentPhotoPreload();
 * 
 * // Preload a single photo
 * preloadPhoto(photo.largeUrl);
 * 
 * // Preload adjacent photos based on current index
 * preloadAdjacentPhotos(allPhotos, currentIndex);
 * ```
 */

import { useCallback, useEffect, useRef } from 'react';
import type { Photo } from '@/types/photo';

interface PreloadCache {
  [url: string]: HTMLImageElement;
}

/**
 * Hook for preloading adjacent photos
 */
export function useAdjacentPhotoPreload() {
  // Cache to store preloaded images
  const preloadCache = useRef<PreloadCache>({});

  /**
   * Preload a single image
   */
  const preloadPhoto = useCallback((url: string) => {
    // Skip if already preloaded
    if (preloadCache.current[url]) {
      return;
    }

    // Create new image and start loading
    const img = new Image();
    img.src = url;
    
    // Store in cache
    preloadCache.current[url] = img;

    if (import.meta.env.DEV) {
      console.log('[Preload] Loading image:', url);
    }

    // Handle load success
    img.onload = () => {
      if (import.meta.env.DEV) {
        console.log('[Preload] Image loaded:', url);
      }
    };

    // Handle load error
    img.onerror = () => {
      console.error('[Preload] Failed to load image:', url);
      // Remove from cache on error
      delete preloadCache.current[url];
    };
  }, []);

  /**
   * Preload adjacent photos based on current index
   */
  const preloadAdjacentPhotos = useCallback(
    (photos: Photo[], currentIndex: number, range: number = 1) => {
      if (!photos || photos.length === 0 || currentIndex < 0) {
        return;
      }

      // Preload previous photos
      for (let i = 1; i <= range; i++) {
        const prevIndex = currentIndex - i;
        if (prevIndex >= 0) {
          const prevPhoto = photos[prevIndex];
          const url = prevPhoto.largeUrl || prevPhoto.originalUrl;
          preloadPhoto(url);
        }
      }

      // Preload next photos
      for (let i = 1; i <= range; i++) {
        const nextIndex = currentIndex + i;
        if (nextIndex < photos.length) {
          const nextPhoto = photos[nextIndex];
          const url = nextPhoto.largeUrl || nextPhoto.originalUrl;
          preloadPhoto(url);
        }
      }
    },
    [preloadPhoto]
  );

  /**
   * Preload photos by IDs
   */
  const preloadPhotosByIds = useCallback(
    (photos: Photo[], photoIds: string[]) => {
      photoIds.forEach((id) => {
        const photo = photos.find((p) => p.id === id);
        if (photo) {
          const url = photo.largeUrl || photo.originalUrl;
          preloadPhoto(url);
        }
      });
    },
    [preloadPhoto]
  );

  /**
   * Clear preload cache
   */
  const clearCache = useCallback(() => {
    preloadCache.current = {};
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearCache();
    };
  }, [clearCache]);

  return {
    preloadPhoto,
    preloadAdjacentPhotos,
    preloadPhotosByIds,
    clearCache,
  };
}

/**
 * Hook for automatic adjacent photo preloading
 * Automatically preloads adjacent photos when current photo changes
 */
export function useAutoAdjacentPreload(
  photos: Photo[],
  currentPhotoId: string | undefined,
  range: number = 1
) {
  const { preloadAdjacentPhotos } = useAdjacentPhotoPreload();

  useEffect(() => {
    if (!currentPhotoId || photos.length === 0) {
      return;
    }

    const currentIndex = photos.findIndex((p) => p.id === currentPhotoId);
    if (currentIndex === -1) {
      return;
    }

    // Preload adjacent photos
    preloadAdjacentPhotos(photos, currentIndex, range);
  }, [currentPhotoId, photos, range, preloadAdjacentPhotos]);
}

export default useAdjacentPhotoPreload;
