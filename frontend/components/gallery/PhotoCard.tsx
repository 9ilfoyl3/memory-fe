'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Video } from 'lucide-react';
import { Photo } from '@/types/photo';
import { cn } from '@/lib/utils';
import { generateBlurDataURL } from '@/lib/utils/image';

interface PhotoCardProps {
  photo: Photo;
  onClick: (element: HTMLElement) => void;
  className?: string;
  priority?: boolean; // For above-the-fold images
}

/**
 * PhotoCard Component
 * 
 * Displays a single photo card with thumbnail image in the waterfall grid.
 * Features:
 * - Maintains original aspect ratio
 * - Hover effect with title overlay
 * - Live photo indicator icon
 * - Framer Motion layoutId for page transitions
 * - Click handler with element reference
 * 
 * Requirements: 1.4, 5.5
 */
export const PhotoCard: React.FC<PhotoCardProps> = ({ photo, onClick, className, priority = false }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);

  const handleClick = () => {
    if (cardRef.current) {
      onClick(cardRef.current);
    }
  };

  const handleImageError = () => {
    console.error(`Failed to load image: ${photo.thumbnailUrl}`);
    setImageError(true);
  };

  // Calculate aspect ratio for the container
  const aspectRatio = photo.width / photo.height;

  return (
    <motion.div
      ref={cardRef}
      data-testid="photo-card"
      layoutId={`photo-${photo.id}`}
      onClick={handleClick}
      className={cn(
        'group relative overflow-hidden rounded-lg cursor-pointer',
        'bg-muted transition-all duration-300',
        'hover:shadow-xl hover:scale-[1.02]',
        className
      )}
      style={{ 
        aspectRatio,
        viewTransitionName: `photo-${photo.id}`,
      } as React.CSSProperties}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
    >
      {/* Thumbnail Image */}
      <Image
        src={imageError ? '/placeholder.svg' : photo.thumbnailUrl}
        alt={photo.title}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        className="object-cover"
        loading={priority ? 'eager' : 'lazy'}
        priority={priority}
        placeholder="blur"
        blurDataURL={generateBlurDataURL(photo.width, photo.height)}
        onError={handleImageError}
      />

      {/* Hover Overlay with Title */}
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent',
          'opacity-0 group-hover:opacity-100 transition-opacity duration-300',
          'flex flex-col justify-end p-4'
        )}
      >
        <h3 className="text-white font-semibold text-sm sm:text-base line-clamp-2">
          {photo.title}
        </h3>
        {photo.dateTaken && (
          <p className="text-white/80 text-xs mt-1">
            {new Date(photo.dateTaken).toLocaleDateString()}
          </p>
        )}
      </div>

      {/* Live Photo Indicator */}
      {photo.isLivePhoto && (
        <div
          data-testid="live-photo-indicator"
          className={cn(
            'absolute top-2 right-2 z-10',
            'bg-black/60 backdrop-blur-sm rounded-full p-1.5',
            'transition-all duration-300',
            'group-hover:bg-black/80'
          )}
        >
          <Video className="w-4 h-4 text-white" />
        </div>
      )}
    </motion.div>
  );
};

export default PhotoCard;
