'use client';

import { useEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { usePhotoStore } from '@/lib/store/photoStore';
import { useUploadStore } from '@/lib/store/uploadStore';
import { photosApi } from '@/lib/api/photos';
import { WaterfallGrid } from '@/components/gallery/WaterfallGrid';
import { UploadProgressToast } from '@/components/shared/UploadProgressToast';
import { Photo } from '@/types/photo';
import { useToast } from '@/hooks/use-toast';
import { getErrorMessage } from '@/lib/utils/error-handler';
import { navigateWithTransition } from '@/lib/utils/view-transitions';

/**
 * Home Page - Waterfall Gallery View
 * 
 * Displays photos in a responsive waterfall layout with infinite scroll.
 * Features:
 * - Fetches initial photos on mount
 * - Infinite scroll pagination
 * - Photo click navigation with transition source tracking
 * - Photo upload with progress tracking
 * - Gallery information card in grid
 * 
 * Requirements: 1.1, 2.1, 2.5
 */
export default function Home() {
  const router = useRouter();
  const { toast } = useToast();
  
  // Get state and actions from photo store
  const {
    photos,
    currentPage,
    hasMore,
    setPhotos,
    addPhotos,
    setCurrentPage,
    setHasMore,
    setTransitionSource,
  } = usePhotoStore();
  
  // Get upload actions from upload store
  const { addUploads } = useUploadStore();
  
  // Local loading state
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  /**
   * Fetch photos from API
   * @param page - Page number to fetch
   * @param append - Whether to append to existing photos or replace
   * @param forceRefresh - Whether to bypass cache
   */
  const fetchPhotos = useCallback(async (page: number, append: boolean = false, forceRefresh: boolean = false) => {
    try {
      console.log(`[Gallery] Fetching photos - page: ${page}, append: ${append}, forceRefresh: ${forceRefresh}`);
      setLoading(true);
      
      const response = await photosApi.getPhotos({
        page,
        limit: 20,
        sortBy: 'createdAt',
        order: 'DESC',
        forceRefresh,
      });
      console.log(response)
      
      console.log(`[Gallery] Received ${response.data.length} photos, total: ${response.meta.total}`);
      
      // Update store with fetched photos
      if (append) {
        addPhotos(response.data);
      } else {
        setPhotos(response.data);
      }
      
      // Update pagination state
      setCurrentPage(page);
      setHasMore(response.meta.page < response.meta.totalPages);
      
    } catch (error) {
      console.error('[Gallery] Failed to fetch photos:', error);
      
      // Stop infinite scroll on error to prevent retry loop
      setHasMore(false);
      
      // Show error toast notification
      toast({
        title: '加载失败',
        description: getErrorMessage(error, '无法加载图片列表，请稍后重试'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [addPhotos, setPhotos, setCurrentPage, setHasMore, toast]);

  /**
   * Load initial photos on component mount
   */
  useEffect(() => {
    fetchPhotos(1, false);
  }, [fetchPhotos]);

  /**
   * Listen for photo upload events and refresh the gallery
   */
  useEffect(() => {
    const handlePhotoUploaded = () => {
      console.log('[Gallery] Photo uploaded, refreshing gallery with cache bypass...');
      // Force refresh the gallery immediately when a photo is uploaded, bypassing cache
      fetchPhotos(1, false, true);
    };

    window.addEventListener('photo-uploaded', handlePhotoUploaded);
    
    return () => {
      window.removeEventListener('photo-uploaded', handlePhotoUploaded);
    };
  }, [fetchPhotos]);

  /**
   * Handle load more for infinite scroll
   * Fetches the next page of photos
   */
  const handleLoadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = currentPage + 1;
      fetchPhotos(nextPage, true);
    }
  }, [loading, hasMore, currentPage, fetchPhotos]);

  /**
   * Prefetch photo detail pages for visible photos
   * This improves navigation performance by preloading routes
   */
  useEffect(() => {
    // Prefetch the first few photo detail pages
    if (Array.isArray(photos) && photos.length > 0) {
      const photosToPreload = photos.slice(0, 10);
      photosToPreload.forEach((photo) => {
        router.prefetch(`/photos/${photo.id}`);
      });
    }
  }, [photos, router]);

  /**
   * Handle photo card click
   * Saves the transition source position and navigates to detail page
   * 
   * @param photo - The clicked photo
   * @param element - The DOM element of the photo card for transition animation
   */
  const handlePhotoClick = useCallback((photo: Photo, element: HTMLElement) => {
    // Get the element's position and dimensions for transition animation
    const rect = element.getBoundingClientRect();
    
    // Save transition source to store for page transition animation
    setTransitionSource({
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    });
    
    // Check if View Transitions API is supported
    if ('startViewTransition' in document) {
      // Use View Transitions API for smooth navigation
      (document as any).startViewTransition(() => {
        router.push(`/photos/${photo.id}`);
      });
    } else {
      // Fallback for browsers that don't support View Transitions
      router.push(`/photos/${photo.id}`);
    }
  }, [router, setTransitionSource]);

  /**
   * Handle file selection for upload
   * Validates files and adds them to the upload queue
   * 
   * @param files - Array of selected files
   */
  const handleFilesSelected = useCallback((files: File[]) => {
    // Filter for image files only
    const imageFiles = files.filter((file) => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      toast({
        title: '无效的文件',
        description: '请选择图片文件',
        variant: 'destructive',
      });
      return;
    }
    
    // Check file sizes (max 50MB per file)
    const maxSize = 50 * 1024 * 1024; // 50MB
    const oversizedFiles = imageFiles.filter((file) => file.size > maxSize);
    
    if (oversizedFiles.length > 0) {
      toast({
        title: '文件过大',
        description: `${oversizedFiles.length} 个文件超过 50MB 限制`,
        variant: 'destructive',
      });
      return;
    }
    
    // Add files to upload queue
    addUploads(imageFiles);
    
    // Show success toast
    toast({
      title: '开始上传',
      description: `正在上传 ${imageFiles.length} 张图片`,
    });
  }, [addUploads, toast]);

  return (
    <motion.main
      className="min-h-screen bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
    >
      {/* Main content area */}
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Waterfall Grid with GalleryInfo as first item */}
        <WaterfallGrid
          photos={photos}
          onPhotoClick={handlePhotoClick}
          onLoadMore={handleLoadMore}
          hasMore={hasMore}
          loading={loading || initialLoading}
          onFilesSelected={handleFilesSelected}
        />
      </div>
      
      {/* Upload Progress Toast */}
      <UploadProgressToast />
    </motion.main>
  );
}
