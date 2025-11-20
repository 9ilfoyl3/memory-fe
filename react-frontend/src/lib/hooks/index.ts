/**
 * Custom hooks for the photo gallery application
 */

export { useInfiniteScroll } from './useInfiniteScroll';
export type { UseInfiniteScrollOptions, UseInfiniteScrollReturn } from './useInfiniteScroll';

export { usePhotoTransition } from './usePhotoTransition';
export type { UsePhotoTransitionReturn } from './usePhotoTransition';

export { usePhotos, usePhoto, useInfinitePhotos, usePrefetchPhotos, usePrefetchPhoto } from './usePhotos';

export { usePhotoUpload } from './usePhotoUpload';

export { useImageLoadProgress, formatBytes } from './useImageLoadProgress';

export { useAdjacentPhotoPreload, useAutoAdjacentPreload } from './useAdjacentPhotoPreload';

export { useViewTransition } from './useViewTransition';

export { useViewTransitionRouter } from './useViewTransitionRouter';

export { useToast, toast } from './use-toast';
export { reducer as toastReducer } from './use-toast';

export { useTheme } from './useTheme';
export type { UseThemeReturn } from './useTheme';
