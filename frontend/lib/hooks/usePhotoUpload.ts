/**
 * Custom hook for photo upload with progress tracking and SWR cache integration
 */

import { useState, useCallback } from 'react';
import { useSWRConfig } from 'swr';
import { photosApi } from '@/lib/api/photos';
import type { UploadResponse } from '@/types/photo';

export interface UploadProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  response?: UploadResponse;
}

export interface UsePhotoUploadReturn {
  uploads: UploadProgress[];
  isUploading: boolean;
  uploadPhotos: (files: File[]) => Promise<void>;
  cancelUpload: (fileIndex: number) => void;
  retryUpload: (fileIndex: number) => Promise<void>;
  clearCompleted: () => void;
}

/**
 * Hook for uploading photos with progress tracking
 * Features:
 * - Multi-file upload support
 * - Progress tracking per file
 * - Error handling and retry mechanism
 * - Automatic SWR cache invalidation
 * 
 * Requirements: 2.5
 */
export function usePhotoUpload(): UsePhotoUploadReturn {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const { mutate } = useSWRConfig();

  /**
   * Check if any upload is in progress
   */
  const isUploading = uploads.some(
    (upload) => upload.status === 'uploading' || upload.status === 'pending'
  );

  /**
   * Upload a single photo
   */
  const uploadSinglePhoto = useCallback(
    async (file: File, index: number): Promise<void> => {
      try {
        // Update status to uploading
        setUploads((prev) =>
          prev.map((upload, i) =>
            i === index ? { ...upload, status: 'uploading' as const, progress: 0 } : upload
          )
        );

        // Simulate progress updates (since axios progress is handled in the API)
        const progressInterval = setInterval(() => {
          setUploads((prev) =>
            prev.map((upload, i) =>
              i === index && upload.progress < 90
                ? { ...upload, progress: upload.progress + 10 }
                : upload
            )
          );
        }, 200);

        // Upload the photo
        const response = await photosApi.uploadPhoto(file);

        // Clear progress interval
        clearInterval(progressInterval);

        // Update status to success
        setUploads((prev) =>
          prev.map((upload, i) =>
            i === index
              ? { ...upload, status: 'success' as const, progress: 100, response }
              : upload
          )
        );

        // Invalidate SWR cache to refresh photo list
        mutate((key) => Array.isArray(key) && key[0] === 'photos');
      } catch (error) {
        // Update status to error
        const errorMessage =
          error instanceof Error ? error.message : 'Upload failed';
        
        setUploads((prev) =>
          prev.map((upload, i) =>
            i === index
              ? { ...upload, status: 'error' as const, error: errorMessage }
              : upload
          )
        );
      }
    },
    [mutate]
  );

  /**
   * Upload multiple photos
   */
  const uploadPhotos = useCallback(
    async (files: File[]): Promise<void> => {
      // Initialize upload progress for all files
      const newUploads: UploadProgress[] = files.map((file) => ({
        file,
        progress: 0,
        status: 'pending' as const,
      }));

      setUploads((prev) => [...prev, ...newUploads]);

      // Get the starting index for new uploads
      const startIndex = uploads.length;

      // Upload files sequentially to avoid overwhelming the server
      for (let i = 0; i < files.length; i++) {
        await uploadSinglePhoto(files[i], startIndex + i);
      }
    },
    [uploads.length, uploadSinglePhoto]
  );

  /**
   * Cancel an upload (only works for pending uploads)
   */
  const cancelUpload = useCallback((fileIndex: number): void => {
    setUploads((prev) =>
      prev.map((upload, i) =>
        i === fileIndex && upload.status === 'pending'
          ? { ...upload, status: 'error' as const, error: 'Cancelled by user' }
          : upload
      )
    );
  }, []);

  /**
   * Retry a failed upload
   */
  const retryUpload = useCallback(
    async (fileIndex: number): Promise<void> => {
      const upload = uploads[fileIndex];
      if (upload && upload.status === 'error') {
        await uploadSinglePhoto(upload.file, fileIndex);
      }
    },
    [uploads, uploadSinglePhoto]
  );

  /**
   * Clear completed uploads from the list
   */
  const clearCompleted = useCallback((): void => {
    setUploads((prev) =>
      prev.filter((upload) => upload.status !== 'success')
    );
  }, []);

  return {
    uploads,
    isUploading,
    uploadPhotos,
    cancelUpload,
    retryUpload,
    clearCompleted,
  };
}
