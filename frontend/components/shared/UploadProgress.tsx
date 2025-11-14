'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, Upload, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface UploadProgressProps {
  /**
   * Current upload progress (0-100)
   */
  progress: number;
  
  /**
   * Name of the file being uploaded
   */
  fileName?: string;
  
  /**
   * Upload status
   */
  status?: 'idle' | 'uploading' | 'success' | 'error';
  
  /**
   * Error message if upload failed
   */
  error?: string;
  
  /**
   * Optional className for custom styling
   */
  className?: string;
  
  /**
   * Callback when user clicks retry (for error state)
   */
  onRetry?: () => void;
  
  /**
   * Callback when user clicks cancel
   */
  onCancel?: () => void;
}

/**
 * UploadProgress Component
 * 
 * Displays upload progress with visual feedback for different states.
 * Shows progress bar, file name, and status indicators.
 * 
 * Requirements: 1.5 (optional upload progress)
 */
export const UploadProgress: React.FC<UploadProgressProps> = ({
  progress,
  fileName,
  status = 'idle',
  error,
  className,
  onRetry,
  onCancel,
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'uploading':
        return <Loader2 className="w-5 h-5 animate-spin text-primary" />;
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Upload className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'uploading':
        return `Uploading... ${progress}%`;
      case 'success':
        return 'Upload complete';
      case 'error':
        return error || 'Upload failed';
      default:
        return 'Ready to upload';
    }
  };

  return (
    <div className={cn('space-y-2 p-4 rounded-lg border bg-card', className)}>
      {/* Header with icon and file name */}
      <div className="flex items-center gap-3">
        {getStatusIcon()}
        <div className="flex-1 min-w-0">
          {fileName && (
            <p className="text-sm font-medium truncate">{fileName}</p>
          )}
          <p
            className={cn(
              'text-xs',
              status === 'error' ? 'text-destructive' : 'text-muted-foreground'
            )}
          >
            {getStatusText()}
          </p>
        </div>
        
        {/* Cancel button */}
        {status === 'uploading' && onCancel && (
          <button
            onClick={onCancel}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
        )}
        
        {/* Retry button */}
        {status === 'error' && onRetry && (
          <button
            onClick={onRetry}
            className="text-xs text-primary hover:text-primary/80 transition-colors"
          >
            Retry
          </button>
        )}
      </div>

      {/* Progress bar */}
      {(status === 'uploading' || status === 'success') && (
        <Progress value={progress} className="h-2" />
      )}
    </div>
  );
};

/**
 * MultiUploadProgress Component
 * 
 * Displays progress for multiple file uploads.
 */
interface MultiUploadProgressProps {
  uploads: Array<{
    id: string;
    fileName: string;
    progress: number;
    status: 'idle' | 'uploading' | 'success' | 'error';
    error?: string;
  }>;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
  className?: string;
}

export const MultiUploadProgress: React.FC<MultiUploadProgressProps> = ({
  uploads,
  onRetry,
  onCancel,
  className,
}) => {
  const totalProgress = uploads.reduce((sum, upload) => sum + upload.progress, 0) / uploads.length;
  const completedCount = uploads.filter(u => u.status === 'success').length;
  const failedCount = uploads.filter(u => u.status === 'error').length;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Overall progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">
            Uploading {uploads.length} file{uploads.length > 1 ? 's' : ''}
          </span>
          <span className="text-muted-foreground">
            {completedCount}/{uploads.length} complete
            {failedCount > 0 && ` (${failedCount} failed)`}
          </span>
        </div>
        <Progress value={totalProgress} className="h-2" />
      </div>

      {/* Individual upload progress */}
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {uploads.map((upload) => (
          <UploadProgress
            key={upload.id}
            fileName={upload.fileName}
            progress={upload.progress}
            status={upload.status}
            error={upload.error}
            onRetry={onRetry ? () => onRetry(upload.id) : undefined}
            onCancel={onCancel ? () => onCancel(upload.id) : undefined}
          />
        ))}
      </div>
    </div>
  );
};

export default UploadProgress;
