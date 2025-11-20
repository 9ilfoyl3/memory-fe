import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Video } from 'lucide-react';
import type { Photo } from '@/types/photo';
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
 * - Enhanced hover and tap animations
 * - Live photo indicator icon with spring animation
 * - Framer Motion layoutId for shared element transitions
 * - Click handler with element reference
 * - Native img with lazy loading (no next/image)
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 6.1, 6.2, 7.1, 7.2, 7.3, 7.4, 7.5
 */
export const PhotoCard: React.FC<PhotoCardProps> = ({ 
  photo, 
  onClick, 
  className, 
  priority = false 
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleClick = () => {
    if (cardRef.current) {
      onClick(cardRef.current);
    }
  };

  const handleImageError = () => {
    console.error(`Failed to load image: ${photo.thumbnailUrl}`);
    setImageError(true);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  // Calculate aspect ratio for the container
  const aspectRatio = photo.width / photo.height;

  return (
    <motion.div
      ref={cardRef}
      layoutId={`photo-${photo.id}`}
      data-testid="photo-card"
      onClick={handleClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={cn(
        'photo-card',
        'group relative overflow-hidden rounded-lg cursor-pointer',
        'bg-muted transition-shadow duration-300',
        className
      )}
      style={{ 
        aspectRatio,
      } as React.CSSProperties}
      // Enhanced hover animation
      whileHover={{ 
        scale: 1.05,
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }}
      // Tap animation for feedback
      whileTap={{ scale: 0.98 }}
      // Card entrance animation
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.4,
        ease: [0.43, 0.13, 0.23, 0.96] // Custom cubic-bezier for smooth animation
      }}
    >
      {/* Thumbnail Image - Native img with lazy loading */}
      <motion.img
        src={imageError ? '/placeholder.svg' : photo.thumbnailUrl}
        alt={photo.title}
        className={cn(
          'w-full h-full object-cover',
          !imageLoaded && 'opacity-0'
        )}
        loading={priority ? 'eager' : 'lazy'}
        onError={handleImageError}
        onLoad={handleImageLoad}
        initial={{ opacity: 0 }}
        animate={{ opacity: imageLoaded ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      {/* Blur placeholder while loading */}
      {!imageLoaded && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("${generateBlurDataURL(photo.width, photo.height)}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      )}

      {/* Hover Overlay with Title - Enhanced animation */}
      <motion.div
        className={cn(
          'absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent',
          'flex flex-col justify-end p-4'
        )}
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ 
            scale: isHovered ? 1 : 0.8, 
            opacity: isHovered ? 1 : 0 
          }}
          transition={{ duration: 0.2 }}
        >
          <h3 className="text-white font-semibold text-sm sm:text-base line-clamp-2">
            {photo.title}
          </h3>
          {photo.dateTaken && (
            <p className="text-white/80 text-xs mt-1">
              {new Date(photo.dateTaken).toLocaleDateString()}
            </p>
          )}
        </motion.div>
      </motion.div>

      {/* Live Photo Indicator - Enhanced with spring animation */}
      {photo.isLivePhoto && (
        <motion.div
          data-testid="live-photo-indicator"
          className={cn(
            'absolute top-2 right-2 z-10',
            'bg-black/60 backdrop-blur-sm rounded-full p-1.5',
            'transition-all duration-300',
            'group-hover:bg-black/80'
          )}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ 
            delay: 0.2, 
            type: 'spring',
            stiffness: 260,
            damping: 20
          }}
        >
          <Video className="w-4 h-4 text-white" />
        </motion.div>
      )}
    </motion.div>
  );
};

export default PhotoCard;
