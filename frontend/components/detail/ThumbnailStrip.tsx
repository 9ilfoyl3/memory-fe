'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Photo } from '@/types/photo';
import { cn } from '@/lib/utils';
import { generateBlurDataURL } from '@/lib/utils/image';

interface ThumbnailStripProps {
  photos: Photo[];
  currentPhotoId: string;
  onPhotoChange: (photo: Photo) => void;
}

/**
 * ThumbnailStrip component displays a horizontal scrollable strip of photo thumbnails
 * Allows users to navigate between photos in the detail view
 */
export function ThumbnailStrip({
  photos,
  currentPhotoId,
  onPhotoChange,
}: ThumbnailStripProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Auto-scroll to the selected thumbnail when it changes
  useEffect(() => {
    if (selectedRef.current && stripRef.current) {
      const strip = stripRef.current;
      const selected = selectedRef.current;
      
      // Calculate the position to scroll to center the selected thumbnail
      const stripWidth = strip.offsetWidth;
      const selectedLeft = selected.offsetLeft;
      const selectedWidth = selected.offsetWidth;
      
      const scrollPosition = selectedLeft - (stripWidth / 2) + (selectedWidth / 2);
      
      strip.scrollTo({
        left: scrollPosition,
        behavior: 'smooth',
      });
    }
  }, [currentPhotoId]);

  if (photos.length === 0) {
    return null;
  }

  return (
    <div data-testid="thumbnail-strip" className="w-full bg-black/30 backdrop-blur-md border-t border-white/10">
      <div
        ref={stripRef}
        className="flex gap-2 p-4 overflow-x-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent"
        style={{
          scrollbarWidth: 'thin',
        }}
      >
        {photos.map((photo) => {
          const isSelected = photo.id === currentPhotoId;
          
          return (
            <button
              key={photo.id}
              data-testid="thumbnail-item"
              ref={isSelected ? selectedRef : null}
              onClick={() => onPhotoChange(photo)}
              className={cn(
                'relative flex-shrink-0 w-20 h-20 rounded-md overflow-hidden transition-all duration-200',
                'hover:ring-2 hover:ring-primary hover:ring-offset-2',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                isSelected && 'ring-2 ring-primary ring-offset-2 ring-offset-background'
              )}
              aria-label={`View ${photo.title}`}
              aria-current={isSelected ? 'true' : 'false'}
            >
              <Image
                src={photo.thumbnailUrl}
                alt={photo.title}
                fill
                sizes="80px"
                className={cn(
                  'object-cover transition-opacity duration-200',
                  !isSelected && 'opacity-60 hover:opacity-100'
                )}
                loading="lazy"
                placeholder="blur"
                blurDataURL={generateBlurDataURL(photo.width, photo.height)}
              />
              
              {/* Live Photo indicator */}
              {photo.isLivePhoto && (
                <div className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5">
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" strokeWidth="2" />
                    <circle cx="12" cy="12" r="3" fill="currentColor" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
