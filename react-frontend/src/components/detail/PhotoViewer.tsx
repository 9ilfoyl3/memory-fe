/**
 * PhotoViewer Component
 * Displays high-resolution photos with navigation controls and keyboard support
 * Enhanced with shared element transitions and touch gesture support
 */

import React, { useEffect, useCallback, useState } from 'react';
import { motion, type PanInfo } from 'framer-motion';
import type { Photo } from '@/types/photo';
import { LivePhotoPlayer } from './LivePhotoPlayer.tsx';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/lib/hooks/use-toast';
import { useImageLoadProgress } from '@/lib/hooks/useImageLoadProgress';
import { ImageLoadProgress } from '@/components/shared/ImageLoadProgress';

interface PhotoViewerProps {
  photo: Photo;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export const PhotoViewer: React.FC<PhotoViewerProps> = ({
  photo,
  onClose,
  onNavigate,
}) => {
  const { toast } = useToast();
  // Use photo.id as part of state key to auto-reset when photo changes
  const [imageError, setImageError] = useState(() => false);
  const [imageLoaded, setImageLoaded] = useState(() => false);
  const [currentPhotoId, setCurrentPhotoId] = useState(photo.id);

  // Determine which image URL to use (prefer largeUrl, fallback to mediumUrl or originalUrl)
  const imageUrl = photo.largeUrl || photo.mediumUrl || photo.originalUrl;

  // Reset state when photo changes (derived state pattern)
  if (currentPhotoId !== photo.id) {
    setCurrentPhotoId(photo.id);
    setImageLoaded(false);
    setImageError(false);
  }

  // Track image loading progress
  const { percentage, loaded, total, isLoading } = useImageLoadProgress(
    imageUrl,
    !imageLoaded && !imageError
  );

  // Handle image loading success
  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  // Handle image loading error
  const handleImageError = () => {
    console.error(`Failed to load image: ${imageUrl}`);
    setImageError(true);
    setImageLoaded(true); // Stop showing progress
    toast({
      title: '图片加载失败',
      description: '无法加载高清图片，请稍后重试',
      variant: 'destructive',
    });
  };

  // Keyboard event handler
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      switch (event.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          onNavigate('prev');
          break;
        case 'ArrowRight':
          onNavigate('next');
          break;
        default:
          break;
      }
    },
    [onClose, onNavigate]
  );

  // Set up keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Handle touch gesture for swipe navigation
  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50; // Minimum swipe distance in pixels
    const velocity = 0.5; // Minimum velocity
    
    if (Math.abs(info.offset.x) > threshold || Math.abs(info.velocity.x) > velocity) {
      if (info.offset.x > 0) {
        // Swiped right - go to previous
        onNavigate('prev');
      } else {
        // Swiped left - go to next
        onNavigate('next');
      }
    }
  };

  return (
    <motion.div
      data-testid="photo-viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 bg-black"
    >
      {/* Close Button */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          data-testid="close-button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm"
          aria-label="关闭"
        >
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Navigation Buttons */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate('prev')}
          className="bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm"
          aria-label="上一张"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
      </div>

      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate('next')}
          className="bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm"
          aria-label="下一张"
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      </div>

      {/* Main Content Area with Touch Gesture Support */}
      <motion.div
        className="w-full h-full flex items-center justify-center p-4"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
      >
        <div className="photo-viewer relative w-full h-full flex items-center justify-center">
          {/* Conditionally render Live Photo Player or Static Image with layoutId */}
          {photo.isLivePhoto && photo.liveVideoUrl ? (
            <motion.div
              layoutId={`photo-${photo.id}`}
              className="max-w-full max-h-full"
            >
              <LivePhotoPlayer photo={photo} className="max-w-full max-h-full" />
            </motion.div>
          ) : (
            <motion.img
              layoutId={`photo-${photo.id}`}
              src={imageError ? '/placeholder.svg' : imageUrl}
              alt={photo.title}
              className="max-w-full max-h-full object-contain"
              onLoad={handleImageLoad}
              onError={handleImageError}
              loading="eager"
              style={{
                width: 'auto',
                height: 'auto',
                maxWidth: '100%',
                maxHeight: '100%',
              }}
            />
          )}

          {/* Image Load Progress Indicator */}
          <ImageLoadProgress
            percentage={percentage}
            loaded={loaded}
            total={total}
            isLoading={isLoading && !imageLoaded}
          />
        </div>
      </motion.div>

      {/* Photo Title Overlay - positioned above thumbnail strip */}
      {photo.title && (
        <div className="absolute bottom-32 left-4 right-4 z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-black/60 text-white px-4 py-3 rounded-lg backdrop-blur-md max-w-2xl"
          >
            <h2 className="text-lg font-semibold">{photo.title}</h2>
            {photo.description && (
              <p className="text-sm text-gray-300 mt-1">{photo.description}</p>
            )}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
