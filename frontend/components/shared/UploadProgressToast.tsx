'use client';

import React from 'react';
import { useUploadStore } from '@/lib/store/uploadStore';
import { cn } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, Upload, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/card';

/**
 * UploadProgressToast Component
 * 
 * Displays a floating toast showing upload progress for all files
 * Features:
 * - Shows progress for each file
 * - Success/error indicators
 * - Retry failed uploads
 * - Clear completed uploads
 * - Auto-dismiss on success
 * 
 * Requirements: 2.5
 */
export const UploadProgressToast: React.FC = () => {
  const { uploads, clearCompleted, removeUpload, retryUpload } = useUploadStore();

  // Don't render if no uploads
  if (uploads.length === 0) {
    return null;
  }

  const activeUploads = uploads.filter(
    (u) => u.status === 'uploading' || u.status === 'pending'
  );
  const completedUploads = uploads.filter((u) => u.status === 'success');
  const failedUploads = uploads.filter((u) => u.status === 'error');

  return (
    <Card
      data-testid="upload-progress-toast"
      className={cn(
        'fixed bottom-4 right-4 z-50',
        'w-96 max-w-[calc(100vw-2rem)]',
        'shadow-lg border-border',
        'max-h-[80vh] overflow-hidden flex flex-col'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Upload className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">
            Uploading {activeUploads.length > 0 ? `${activeUploads.length} photo${activeUploads.length > 1 ? 's' : ''}` : 'Complete'}
          </h3>
        </div>
        
        {completedUploads.length > 0 && failedUploads.length === 0 && activeUploads.length === 0 && (
          <button
            onClick={clearCompleted}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear completed"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Upload list */}
      <div className="overflow-y-auto max-h-96 p-4 space-y-3">
        {uploads.map((upload) => (
          <div
            key={upload.id}
            className={cn(
              'flex items-start gap-3 p-3 rounded-md',
              'bg-muted/50 transition-all',
              upload.status === 'success' && 'bg-green-500/10',
              upload.status === 'error' && 'bg-red-500/10'
            )}
          >
            {/* Status icon */}
            <div className="flex-shrink-0 mt-0.5">
              {upload.status === 'uploading' && (
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              )}
              {upload.status === 'pending' && (
                <div className="w-5 h-5 border-2 border-muted-foreground rounded-full" />
              )}
              {upload.status === 'success' && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
              {upload.status === 'error' && (
                <AlertCircle className="w-5 h-5 text-red-500" />
              )}
            </div>

            {/* File info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{upload.file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(upload.file.size / 1024 / 1024).toFixed(2)} MB
              </p>

              {/* Progress bar */}
              {upload.status === 'uploading' && (
                <div className="mt-2 w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-300"
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
              )}

              {/* Error message */}
              {upload.status === 'error' && upload.error && (
                <p className="text-xs text-red-500 mt-1">{upload.error}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex-shrink-0">
              {upload.status === 'error' && (
                <button
                  onClick={() => retryUpload(upload.id)}
                  className="p-1 hover:bg-muted rounded transition-colors"
                  aria-label="Retry upload"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
              {(upload.status === 'success' || upload.status === 'error') && (
                <button
                  onClick={() => removeUpload(upload.id)}
                  className="p-1 hover:bg-muted rounded transition-colors"
                  aria-label="Remove"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer with summary */}
      {(completedUploads.length > 0 || failedUploads.length > 0) && (
        <div className="p-4 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between text-sm">
            {completedUploads.length > 0 && (
              <span className="text-green-600 dark:text-green-400">
                {completedUploads.length} completed
              </span>
            )}
            {failedUploads.length > 0 && (
              <span className="text-red-600 dark:text-red-400">
                {failedUploads.length} failed
              </span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export default UploadProgressToast;
