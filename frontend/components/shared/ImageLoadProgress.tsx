/**
 * ImageLoadProgress Component
 * Displays image loading progress indicator
 */

'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatBytes } from '@/lib/hooks/useImageLoadProgress';

interface ImageLoadProgressProps {
  percentage: number;
  loaded: number;
  total: number;
  isLoading: boolean;
  className?: string;
}

/**
 * Component that displays image loading progress
 * Shows percentage and file size information
 * 
 * @example
 * ```tsx
 * <ImageLoadProgress
 *   percentage={75}
 *   loaded={1500000}
 *   total={2000000}
 *   isLoading={true}
 * />
 * ```
 */
export const ImageLoadProgress: React.FC<ImageLoadProgressProps> = ({
  percentage,
  loaded,
  total,
  isLoading,
  className,
}) => {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'absolute bottom-28 right-4 z-20',
            'bg-black/80 backdrop-blur-md',
            'text-white rounded-lg shadow-2xl',
            'px-4 py-3 min-w-[200px]',
            className
          )}
        >
          <div className="flex items-center gap-3">
            {/* Spinner */}
            <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" />
            
            {/* Progress Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-medium">加载中</span>
                <span className="text-sm font-bold">{percentage}%</span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-white rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>
              
              {/* File Size Info */}
              {total > 0 && (
                <div className="text-xs text-white/70 mt-1">
                  {formatBytes(loaded)} / {formatBytes(total)}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImageLoadProgress;
