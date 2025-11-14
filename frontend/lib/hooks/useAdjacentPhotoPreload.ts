/**
 * useAdjacentPhotoPreload Hook
 * 
 * Preloads adjacent photos (previous and next) in the detail view
 * to provide instant navigation without loading delays
 * 
 * Requirements: 9.1, 9.3
 */

import { useEffect } from 'react';
import { Photo } from '@/types/photo';
import { preloadImages } from '@/lib/utils/image';

interface UseAdjacentPhotoPreloadProps {
  /**
   * All available photos
   */
  photos: Photo[];
  
  /**
   * Current photo ID
   */
  currentPhotoId: string;
  
  /**
   * Whether to enable preloading
   */
  enabled?: boolean;
}

/**
 * Hook to preload adjacent photos for faster navigation
 * Preloads the previous and next photo's large/medium images
 */
export function useAdjacentPhotoPreload({
  photos,
  currentPhotoId,
  enabled = true,
}: UseAdjacentPhotoPreloadProps) {
  useEffect(() => {
    if (!enabled || photos.length === 0) {
      return;
    }

    const currentIndex = photos.findIndex((p) => p.id === currentPhotoId);
    if (currentIndex === -1) {
      return;
    }

    // Determine adjacent photo indices (with wrapping)
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : photos.length - 1;
    const nextIndex = currentIndex < photos.length - 1 ? currentIndex + 1 : 0;

    const adjacentPhotos = [photos[prevIndex], photos[nextIndex]];

    // Collect URLs to preload (prefer large, fallback to medium or original)
    const urlsToPreload: string[] = [];
    
    adjacentPhotos.forEach((photo) => {
      if (photo) {
        const imageUrl = photo.largeUrl || photo.mediumUrl || photo.originalUrl;
        if (imageUrl) {
          urlsToPreload.push(imageUrl);
        }
        
        // Also preload live video if it's a live photo
        if (photo.isLivePhoto && photo.liveVideoUrl) {
          urlsToPreload.push(photo.liveVideoUrl);
        }
      }
    });

    // Preload images asynchronously
    if (urlsToPreload.length > 0) {
      preloadImages(urlsToPreload).catch((error) => {
        console.warn('Failed to preload adjacent photos:', error);
      });
    }
  }, [photos, currentPhotoId, enabled]);
}
