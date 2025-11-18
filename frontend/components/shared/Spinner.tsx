'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  /**
   * Size of the spinner
   */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  
  /**
   * Optional className for custom styling
   */
  className?: string;
  
  /**
   * Optional text to display next to the spinner
   */
  text?: string;
  
  /**
   * Whether to center the spinner
   */
  centered?: boolean;
  
  /**
   * Optional data-testid for testing
   */
  'data-testid'?: string;
}

/**
 * Spinner Component
 * 
 * A loading indicator component with customizable size and optional text.
 * Uses lucide-react's Loader2 icon with spin animation.
 * 
 * Requirements: 1.5
 */
export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  className,
  text,
  centered = false,
  'data-testid': dataTestId,
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg',
  };

  const content = (
    <>
      <Loader2
        className={cn(
          'animate-spin text-muted-foreground',
          sizeClasses[size],
          className
        )}
      />
      {text && (
        <span className={cn('ml-2 text-muted-foreground', textSizeClasses[size])}>
          {text}
        </span>
      )}
    </>
  );

  if (centered) {
    return (
      <div data-testid={dataTestId} className="flex justify-center items-center w-full py-8">
        {content}
      </div>
    );
  }

  return (
    <div data-testid={dataTestId} className="flex items-center">
      {content}
    </div>
  );
};

/**
 * FullPageSpinner Component
 * 
 * A full-page loading spinner for page transitions or initial loads.
 */
export const FullPageSpinner: React.FC<{ text?: string }> = ({ text = 'Loading...' }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-lg text-muted-foreground">{text}</p>
      </div>
    </div>
  );
};

/**
 * InlineSpinner Component
 * 
 * A small inline spinner for buttons or inline loading states.
 */
export const InlineSpinner: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <Loader2 className={cn('w-4 h-4 animate-spin', className)} />
  );
};

export default Spinner;
