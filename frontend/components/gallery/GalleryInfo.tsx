import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface GalleryInfoProps {
  className?: string;
}

/**
 * GalleryInfo Component
 * 
 * Displays gallery information in a fixed position card at the top-left corner.
 * Features:
 * - Semi-transparent background with backdrop blur
 * - Responsive design (full width on mobile, fixed width on desktop)
 * - Gallery name and description
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.4
 */
export const GalleryInfo: React.FC<GalleryInfoProps> = ({ className }) => {
  return (
    <Card
      className={cn(
        // Fixed positioning at top-left
        'fixed top-4 left-4 z-10',
        // Semi-transparent background with backdrop blur
        'bg-background/80 backdrop-blur-md',
        // Responsive width: full width on mobile (with margins), fixed width on desktop
        'w-[calc(100%-2rem)] sm:w-96',
        // Shadow and border styling
        'border-border/50 shadow-lg',
        className
      )}
    >
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-xl sm:text-2xl">
          Photo Gallery
        </CardTitle>
        <CardDescription className="text-sm sm:text-base mt-2">
          A modern photo gallery showcasing beautiful moments captured through the lens.
          Browse through the collection and explore detailed EXIF information.
        </CardDescription>
      </CardHeader>
    </Card>
  );
};

export default GalleryInfo;
