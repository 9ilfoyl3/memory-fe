'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { usePhotoStore } from '@/lib/store/photoStore';
import { photosApi } from '@/lib/api/photos';
import { WaterfallGrid } from '@/components/gallery/WaterfallGrid';
import { GalleryInfo } from '@/components/gallery/GalleryInfo';
import { Photo } from '@/types/photo';
import { useToast } from '@/hooks/use-toast';
import { getErrorMessage } from '@/lib/utils/error-handler';

/**
 * Home Page - Waterfall Gallery View
 * 
 * Displays photos in a responsive waterfall layout with infinite scroll.
 * Features:
 * - Fetches initial photos on mount
 * - Infinite scroll pagination
 * - Photo click navigation with transition source tracking
 * - Gallery information overlay
 * 
 * Requirements: 1.1, 2.1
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
  
  // Local loading state
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  /**
   * Fetch photos from API
   * @param page - Page number to fetch
   * @param append - Whether to append to existing photos or replace
   */
  const fetchPhotos = useCallback(async (page: number, append: boolean = false) => {
    try {
      setLoading(true);
      
      const response = await photosApi.getPhotos({
        page,
        limit: 20,
        sortBy: 'createdAt',
        order: 'DESC',
      });
      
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
      console.error('Failed to fetch photos:', error);
      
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
    const photosToPreload = photos.slice(0, 10);
    photosToPreload.forEach((photo) => {
      router.prefetch(`/photos/${photo.id}`);
    });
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
    
    // Navigate to photo detail page
    router.push(`/photos/${photo.id}`);
  }, [router, setTransitionSource]);

  return (
    <motion.main
      className="min-h-screen bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
    >
      {/* Gallery Info - Fixed at top-left corner */}
      <GalleryInfo />
      
      {/* Main content area with padding to account for fixed GalleryInfo */}
      <div className="container mx-auto px-4 pt-32 pb-8 sm:pt-40 sm:px-6 lg:px-8">
        {/* Waterfall Grid */}
        <WaterfallGrid
          photos={photos}
          onPhotoClick={handlePhotoClick}
          onLoadMore={handleLoadMore}
          hasMore={hasMore}
          loading={loading || initialLoading}
        />
      </div>
    </motion.main>
  );
}
