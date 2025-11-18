'use client';

import React from 'react';
import { Photo } from '@/types/photo';
import { PhotoCard } from './PhotoCard';
import { GalleryInfo } from './GalleryInfo';
import { PhotoCardSkeleton } from '@/components/shared/Skeleton';
import { Spinner } from '@/components/shared/Spinner';
import { useInfiniteScroll } from '@/lib/hooks/useInfiniteScroll';
import { cn } from '@/lib/utils';
import { ImageOff } from 'lucide-react';

interface WaterfallGridProps {
  /**
   * Array of photos to display in the grid
   */
  photos: Photo[];
  
  /**
   * Callback when a photo card is clicked
   * Receives the photo and the DOM element for transition animations
   */
  onPhotoClick: (photo: Photo, element: HTMLElement) => void;
  
  /**
   * Callback to load more photos (infinite scroll)
   */
  onLoadMore: () => void;
  
  /**
   * Whether there are more photos to load
   */
  hasMore: boolean;
  
  /**
   * Whether photos are currently being loaded
   */
  loading: boolean;
  
  /**
   * Callback when files are selected for upload
   */
  onFilesSelected?: (files: File[]) => void;
  
  /**
   * Optional className for the grid container
   */
  className?: string;
}

/**
 * WaterfallGrid Component
 * 
 * Displays photos in a responsive masonry/waterfall layout using CSS Grid.
 * Features:
 * - GalleryInfo card as the first grid item
 * - Responsive column count (1-2 on mobile, 2-3 on tablet, 3-4 on desktop)
 * - Infinite scroll with automatic loading
 * - Loading skeleton screens
 * - Empty state handling
 * - Maintains photo aspect ratios
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.5, 2.1, 2.4
 */
export const WaterfallGrid: React.FC<WaterfallGridProps> = ({
  photos,
  onPhotoClick,
  onLoadMore,
  hasMore,
  loading,
  onFilesSelected,
  className,
}) => {
  // Integrate infinite scroll hook
  const { isBottom } = useInfiniteScroll({
    onLoadMore,
    hasMore,
    loading,
    threshold: 200,
  });

  // Handle photo card click
  const handlePhotoClick = (photo: Photo) => (element: HTMLElement) => {
    onPhotoClick(photo, element);
  };

  // Empty state - no photos and not loading
  if ((!photos || photos.length === 0) && !loading) {
    return (
      <div className={cn('w-full', className)}>
        <div
          data-testid="waterfall-grid"
          className={cn(
            'grid gap-4',
            'grid-cols-1',
            'sm:grid-cols-2',
            'md:grid-cols-3',
            'lg:grid-cols-3',
            'xl:grid-cols-4',
            'auto-rows-auto'
          )}
        >
          {/* Show GalleryInfo even when empty */}
          <GalleryInfo onFilesSelected={onFilesSelected} />
        </div>
        
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center px-4 mt-8">
          <div className="rounded-full bg-muted p-6 mb-4">
            <ImageOff className="w-12 h-12 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">还没有照片</h3>
          <p className="text-muted-foreground max-w-md mb-4">
            图库中还没有照片。点击上方的&ldquo;上传照片&rdquo;按钮开始添加您的精彩瞬间。
          </p>
          <p className="text-sm text-muted-foreground">
            支持拖拽上传，最大 10MB
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      {/* True Waterfall/Masonry Layout using CSS columns */}
      <div
        data-testid="waterfall-grid"
        className={cn(
          // CSS columns for true masonry layout
          'columns-1',
          'sm:columns-2',
          'md:columns-3',
          'lg:columns-3',
          'xl:columns-4',
          'gap-4'
        )}
      >
        {/* GalleryInfo as the first element in waterfall */}
        <div className="break-inside-avoid mb-4">
          <GalleryInfo onFilesSelected={onFilesSelected} />
        </div>

        {/* Render photo cards */}
        {Array.isArray(photos) && photos.map((photo, index) => (
          <div key={photo.id} className="break-inside-avoid mb-4">
            <PhotoCard
              photo={photo}
              onClick={handlePhotoClick(photo)}
              priority={index < 6} // Prioritize first 6 images (above the fold)
            />
          </div>
        ))}

        {/* Loading skeleton screens */}
        {loading && (
          <>
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={`skeleton-${index}`} className="break-inside-avoid mb-4">
                <PhotoCardSkeleton data-testid="loading-skeleton" />
              </div>
            ))}
          </>
        )}
      </div>

      {/* Loading indicator at bottom */}
      {loading && photos.length > 0 && (
        <Spinner size="md" text="Loading more photos..." centered data-testid="spinner" />
      )}

      {/* End of content indicator */}
      {!hasMore && photos.length > 0 && (
        <div className="flex justify-center items-center py-8">
          <p className="text-sm text-muted-foreground">
            You&apos;ve reached the end
          </p>
        </div>
      )}
    </div>
  );
};

export default WaterfallGrid;
