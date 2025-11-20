/**
 * Zustand store for managing photo gallery state
 * Handles photos list, pagination, and transition animations
 */

import { create } from 'zustand';
import type { Photo } from '@/types/photo';

/**
 * Transition source for shared element animations
 * Stores the position and dimensions of the clicked photo card
 */
export interface TransitionSource {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Photo store state interface
 */
export interface PhotoStore {
  // Photo list state
  photos: Photo[];
  
  // Pagination state
  currentPage: number;
  hasMore: boolean;
  
  // Transition animation state
  transitionSource: TransitionSource | null;
  
  // Scroll position state (for preserving scroll on navigation)
  scrollPosition: number;
  
  // Actions
  setPhotos: (photos: Photo[]) => void;
  addPhotos: (photos: Photo[]) => void;
  setCurrentPage: (page: number) => void;
  setHasMore: (hasMore: boolean) => void;
  setTransitionSource: (source: TransitionSource | null) => void;
  setScrollPosition: (position: number) => void;
  reset: () => void;
}

/**
 * Initial state
 */
const initialState = {
  photos: [],
  currentPage: 1,
  hasMore: true,
  transitionSource: null,
  scrollPosition: 0,
};

/**
 * Create the photo store using Zustand
 */
export const usePhotoStore = create<PhotoStore>((set) => ({
  ...initialState,
  
  /**
   * Replace the entire photos array
   * Used when loading initial data or refreshing
   */
  setPhotos: (photos: Photo[]) => set({ photos }),
  
  /**
   * Append photos to the existing array
   * Used for infinite scroll pagination
   */
  addPhotos: (photos: Photo[]) => set((state) => ({
    photos: [...state.photos, ...photos],
  })),
  
  /**
   * Update the current page number
   */
  setCurrentPage: (page: number) => set({ currentPage: page }),
  
  /**
   * Update whether there are more photos to load
   */
  setHasMore: (hasMore: boolean) => set({ hasMore }),
  
  /**
   * Set the transition source for page animations
   * Stores the position and size of the clicked photo card
   */
  setTransitionSource: (source: TransitionSource | null) => set({ transitionSource: source }),
  
  /**
   * Set the scroll position
   * Used to preserve scroll position when navigating between pages
   */
  setScrollPosition: (position: number) => set({ scrollPosition: position }),
  
  /**
   * Reset the store to initial state
   * Useful for cleanup or re-initialization
   */
  reset: () => set(initialState),
}));
