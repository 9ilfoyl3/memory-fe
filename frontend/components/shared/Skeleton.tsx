'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Optional className for custom styling
   */
  className?: string;
  
  /**
   * Variant of the skeleton
   */
  variant?: 'default' | 'circular' | 'rectangular' | 'text';
  
  /**
   * Width of the skeleton (can be string or number)
   */
  width?: string | number;
  
  /**
   * Height of the skeleton (can be string or number)
   */
  height?: string | number;
}

/**
 * Skeleton Component
 * 
 * A versatile skeleton loader component for displaying loading states.
 * Supports different variants and customizable dimensions.
 * 
 * Requirements: 1.5
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = 'default',
  width,
  height,
  style,
  ...props
}) => {
  const variantClasses = {
    default: 'rounded-md',
    circular: 'rounded-full',
    rectangular: 'rounded-none',
    text: 'rounded-sm h-4',
  };

  const inlineStyles: React.CSSProperties = {
    ...style,
    ...(width && { width: typeof width === 'number' ? `${width}px` : width }),
    ...(height && { height: typeof height === 'number' ? `${height}px` : height }),
  };

  return (
    <div
      className={cn(
        'animate-pulse bg-muted',
        variantClasses[variant],
        className
      )}
      style={inlineStyles}
      {...props}
    />
  );
};

/**
 * PhotoCardSkeleton Component
 * 
 * Specialized skeleton for photo cards in the waterfall grid.
 * Displays a placeholder with random aspect ratios to simulate real photos.
 */
export const PhotoCardSkeleton: React.FC<{ className?: string }> = ({ className }) => {
  // Generate random aspect ratio for more realistic skeleton
  const aspectRatios = React.useMemo(
    () => [
      '3/4',   // Portrait
      '4/3',   // Landscape
      '1/1',   // Square
      '16/9',  // Wide
      '9/16',  // Tall
    ],
    []
  );
  
  const randomAspectRatio = React.useMemo(
    () => aspectRatios[Math.floor(Math.random() * aspectRatios.length)],
    [aspectRatios]
  );

  return (
    <div
      className={cn('rounded-lg overflow-hidden', className)}
      style={{ aspectRatio: randomAspectRatio }}
    >
      <Skeleton className="w-full h-full" />
    </div>
  );
};

/**
 * ExifPanelSkeleton Component
 * 
 * Skeleton loader for the EXIF information panel.
 */
export const ExifPanelSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 p-6">
      {/* Camera Info Section */}
      <div className="space-y-3">
        <Skeleton variant="text" width="40%" />
        <div className="space-y-2">
          <Skeleton variant="text" width="80%" />
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="75%" />
        </div>
      </div>

      {/* Settings Section */}
      <div className="space-y-3">
        <Skeleton variant="text" width="50%" />
        <div className="grid grid-cols-2 gap-2">
          <Skeleton variant="text" width="90%" />
          <Skeleton variant="text" width="90%" />
          <Skeleton variant="text" width="90%" />
          <Skeleton variant="text" width="90%" />
        </div>
      </div>

      {/* Metadata Section */}
      <div className="space-y-3">
        <Skeleton variant="text" width="45%" />
        <div className="space-y-2">
          <Skeleton variant="text" width="85%" />
          <Skeleton variant="text" width="80%" />
          <Skeleton variant="text" width="75%" />
        </div>
      </div>
    </div>
  );
};

/**
 * ThumbnailStripSkeleton Component
 * 
 * Skeleton loader for the thumbnail strip.
 */
export const ThumbnailStripSkeleton: React.FC = () => {
  return (
    <div className="flex gap-2 overflow-x-auto p-2">
      {Array.from({ length: 10 }).map((_, index) => (
        <Skeleton
          key={`thumb-skeleton-${index}`}
          className="flex-shrink-0"
          width={80}
          height={80}
        />
      ))}
    </div>
  );
};

export default Skeleton;
