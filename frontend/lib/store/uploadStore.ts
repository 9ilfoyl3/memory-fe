/**
 * Zustand store for managing photo upload state
 * Handles upload queue, progress tracking, and global upload status
 */

import { create } from 'zustand';
import { photosApi } from '@/lib/api/photos';

/**
 * Upload item representing a single file upload
 */
export interface UploadItem {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  photoId?: string;
  thumbnailUrl?: string;
}

/**
 * Upload store state interface
 */
export interface UploadStore {
  // Upload queue
  uploads: UploadItem[];
  
  // Global upload state
  isUploading: boolean;
  
  // Actions
  addUploads: (files: File[]) => void;
  updateUpload: (id: string, updates: Partial<UploadItem>) => void;
  removeUpload: (id: string) => void;
  clearCompleted: () => void;
  clearAll: () => void;
  retryUpload: (id: string) => Promise<void>;
  startUpload: (id: string) => Promise<void>;
}

/**
 * Generate a unique ID for upload items
 */
const generateUploadId = (): string => {
  return `upload-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Create the upload store using Zustand
 */
export const useUploadStore = create<UploadStore>((set, get) => ({
  uploads: [],
  isUploading: false,
  
  /**
   * Add files to the upload queue
   * Automatically starts uploading them
   */
  addUploads: (files: File[]) => {
    const newUploads: UploadItem[] = files.map((file) => ({
      id: generateUploadId(),
      file,
      progress: 0,
      status: 'pending' as const,
    }));
    
    set((state) => ({
      uploads: [...state.uploads, ...newUploads],
      isUploading: true,
    }));
    
    // Start uploading each file
    newUploads.forEach((upload) => {
      get().startUpload(upload.id);
    });
  },
  
  /**
   * Update an upload item
   */
  updateUpload: (id: string, updates: Partial<UploadItem>) => {
    set((state) => ({
      uploads: state.uploads.map((upload) =>
        upload.id === id ? { ...upload, ...updates } : upload
      ),
    }));
    
    // Update global uploading state
    const { uploads } = get();
    const hasActiveUploads = uploads.some(
      (u) => u.status === 'uploading' || u.status === 'pending'
    );
    
    if (!hasActiveUploads) {
      set({ isUploading: false });
    }
  },
  
  /**
   * Remove an upload from the queue
   */
  removeUpload: (id: string) => {
    set((state) => ({
      uploads: state.uploads.filter((upload) => upload.id !== id),
    }));
  },
  
  /**
   * Clear all completed uploads (success or error)
   */
  clearCompleted: () => {
    set((state) => ({
      uploads: state.uploads.filter(
        (upload) => upload.status === 'uploading' || upload.status === 'pending'
      ),
    }));
  },
  
  /**
   * Clear all uploads
   */
  clearAll: () => {
    set({ uploads: [], isUploading: false });
  },
  
  /**
   * Retry a failed upload
   */
  retryUpload: async (id: string) => {
    const upload = get().uploads.find((u) => u.id === id);
    if (upload && upload.status === 'error') {
      await get().startUpload(id);
    }
  },
  
  /**
   * Start uploading a file
   */
  startUpload: async (id: string) => {
    const upload = get().uploads.find((u) => u.id === id);
    if (!upload) return;
    
    try {
      // Update status to uploading
      get().updateUpload(id, { status: 'uploading', progress: 0, error: undefined });
      
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        const currentUpload = get().uploads.find((u) => u.id === id);
        if (currentUpload && currentUpload.progress < 90) {
          get().updateUpload(id, { progress: currentUpload.progress + 10 });
        }
      }, 200);
      
      // Upload the photo
      const response = await photosApi.uploadPhoto(upload.file);
      
      // Clear progress interval
      clearInterval(progressInterval);
      
      // Update status to success
      get().updateUpload(id, {
        status: 'success',
        progress: 100,
        photoId: response.id,
        thumbnailUrl: response.thumbnailUrl,
      });
      
      // Trigger a custom event that the page can listen to
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('photo-uploaded', { 
          detail: { photoId: response.id } 
        }));
      }
      
      // Auto-remove successful uploads after 3 seconds
      setTimeout(() => {
        get().removeUpload(id);
      }, 3000);
    } catch (error) {
      // Update status to error
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      
      get().updateUpload(id, {
        status: 'error',
        error: errorMessage,
        progress: 0,
      });
    }
  },
}));
