/**
 * PhotoViewer Component
 * Displays high-resolution photos with navigation controls and keyboard support
 */

'use client';

import React, { useEffect, useCallback, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Photo } from '@/types/photo';
import { LivePhotoPlayer } from './LivePhotoPlayer';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { generateBlurDataURL } from '@/lib/utils/image';
import { useToast } from '@/hooks/use-toast';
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
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Determine which image URL to use (prefer largeUrl, fallback to mediumUrl or originalUrl)
  const imageUrl = photo.largeUrl || photo.mediumUrl || photo.originalUrl;

  // Track image loading progress
  const { percentage, loaded, total, isLoading } = useImageLoadProgress(
    imageUrl,
    !imageLoaded && !imageError
  );

  // Reset loaded state when photo changes
  useEffect(() => {
    setImageLoaded(false);
  }, [photo.id]);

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

      {/* Main Content Area */}
      <div className="w-full h-full flex items-center justify-center p-4">
        <div className="photo-viewer relative w-full h-full flex items-center justify-center">
          {/* Conditionally render Live Photo Player or Static Image */}
          {photo.isLivePhoto && photo.liveVideoUrl ? (
            <LivePhotoPlayer photo={photo} className="max-w-full max-h-full" />
          ) : (
            <Image
              src={imageError ? '/placeholder.svg' : imageUrl}
              alt={photo.title}
              width={photo.width}
              height={photo.height}
              className="max-w-full max-h-full object-contain"
              priority
              quality={95}
              placeholder="blur"
              blurDataURL={generateBlurDataURL(photo.width, photo.height)}
              onLoad={handleImageLoad}
              onError={handleImageError}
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
      </div>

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
