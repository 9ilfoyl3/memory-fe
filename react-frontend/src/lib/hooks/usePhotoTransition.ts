/**
 * Custom hook for managing photo transition animations
 * Handles layoutId generation and transition state for shared element animations
 */

import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePhotoStore, type TransitionSource } from '@/lib/store/photoStore';
import type { Photo } from '@/types/photo';

export interface UsePhotoTransitionReturn {
  /**
   * Generate a unique layoutId for Framer Motion shared element animation
   */
  getLayoutId: (photoId: string) => string;
  
  /**
   * Handle photo click - captures position and navigates to detail page
   */
  handlePhotoClick: (photo: Photo, element: HTMLElement) => void;
  
  /**
   * Get the current transition source
   */
  transitionSource: TransitionSource | null;
  
  /**
   * Clear the transition source
   */
  clearTransitionSource: () => void;
}

/**
 * Hook to manage photo transition animations between gallery and detail views
 * Uses Framer Motion's layoutId for shared element transitions
 * 
 * @example
 * ```tsx
 * const { getLayoutId, handlePhotoClick } = usePhotoTransition();
 * 
 * <motion.div
 *   layoutId={getLayoutId(photo.id)}
 *   onClick={(e) => handlePhotoClick(photo, e.currentTarget)}
 * >
 *   <img src={photo.thumbnailUrl} alt={photo.title} />
 * </motion.div>
 * ```
 */
export function usePhotoTransition(): UsePhotoTransitionReturn {
  const navigate = useNavigate();
  const { transitionSource, setTransitionSource } = usePhotoStore();

  /**
   * Generate a consistent layoutId for a photo
   * This is used by Framer Motion to identify shared elements
   */
  const getLayoutId = useCallback((photoId: string): string => {
    return `photo-${photoId}`;
  }, []);

  /**
   * Handle photo card click
   * Captures the element's position and dimensions for transition animation
   * Then navigates to the detail page
   */
  const handlePhotoClick = useCallback(
    (photo: Photo, element: HTMLElement) => {
      // Get the element's bounding rectangle
      const rect = element.getBoundingClientRect();
      
      // Store the position and dimensions for the transition animation
      const source: TransitionSource = {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      };
      
      setTransitionSource(source);
      
      // Navigate to detail page using React Router
      navigate(`/photos/${photo.id}`);
    },
    [navigate, setTransitionSource]
  );

  /**
   * Clear the transition source
   * Useful when returning to gallery or canceling transition
   */
  const clearTransitionSource = useCallback(() => {
    setTransitionSource(null);
  }, [setTransitionSource]);

  return {
    getLayoutId,
    handlePhotoClick,
    transitionSource,
    clearTransitionSource,
  };
}
