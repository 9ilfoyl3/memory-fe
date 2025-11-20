/**
 * Photo Detail Page
 * Displays a single photo with high-resolution image, EXIF panel, and thumbnail navigation
 * Route: /photos/:id
 * 
 * Requirements: 3.2, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Photo } from '@/types/photo';
import { photosApi } from '@/lib/api/photos';
import { usePhotoStore } from '@/lib/store/photoStore';
import { PhotoViewer } from '@/components/detail/PhotoViewer';
import { ExifPanel } from '@/components/detail/ExifPanel';
import { ThumbnailStrip } from '@/components/detail/ThumbnailStrip';
import { FullPageSpinner } from '@/components/shared/Spinner';
import { useToast } from '@/lib/hooks/use-toast';
import { getErrorMessage } from '@/lib/utils/error-handler';
import { useAutoAdjacentPreload } from '@/lib/hooks/useAdjacentPhotoPreload';

export default function PhotoDetailPage() {
  const { id: photoId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Local state for current photo and all photos
  const [currentPhoto, setCurrentPhoto] = useState<Photo | null>(null);
  const [allPhotos, setAllPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Get photos from store (if available from previous navigation)
  const photosFromStore = usePhotoStore((state) => state.photos);

  // Fetch photo details and all photos for navigation
  useEffect(() => {
    if (!photoId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch current photo details
        const photoDetails = await photosApi.getPhotoById(photoId);
        setCurrentPhoto(photoDetails);

        // Fetch all photos for thumbnail navigation
        // Use store photos if available, otherwise fetch from API
        if (photosFromStore.length > 0) {
          setAllPhotos(photosFromStore);
        } else {
          // Fetch a reasonable number of photos for navigation
          const response = await photosApi.getPhotos({ page: 1, limit: 100 });
          setAllPhotos(response.data);
        }
      } catch (err) {
        console.error('Failed to fetch photo:', err);
        const errorMessage = getErrorMessage(err, '无法加载图片详情');
        setError(errorMessage);
        
        // Show error toast
        toast({
          title: '加载失败',
          description: errorMessage,
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [photoId, photosFromStore, toast]);

  // Automatically preload adjacent photos for faster navigation
  // Preloads 1 photo on each side (prev and next)
  useAutoAdjacentPreload(allPhotos, photoId, 1);

  // Handle close - return to home page
  const handleClose = () => {
    navigate('/');
  };

  // Handle navigation between photos
  const handleNavigate = (direction: 'prev' | 'next') => {
    if (!photoId || allPhotos.length === 0) return;

    const currentIndex = allPhotos.findIndex((p) => p.id === photoId);
    if (currentIndex === -1) return;

    let newIndex: number;
    if (direction === 'prev') {
      newIndex = currentIndex > 0 ? currentIndex - 1 : allPhotos.length - 1;
    } else {
      newIndex = currentIndex < allPhotos.length - 1 ? currentIndex + 1 : 0;
    }

    const newPhoto = allPhotos[newIndex];
    navigate(`/photos/${newPhoto.id}`);
  };

  // Handle thumbnail click
  const handleThumbnailClick = (photo: Photo) => {
    navigate(`/photos/${photo.id}`);
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          handleClose();
          break;
        case 'ArrowLeft':
          handleNavigate('prev');
          break;
        case 'ArrowRight':
          handleNavigate('next');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [allPhotos, photoId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Loading state
  if (loading) {
    return <FullPageSpinner text="加载中..." />;
  }

  // Error state
  if (error || !currentPhoto) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-white text-lg">{error || '图片未找到'}</p>
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-white text-black rounded-md hover:bg-gray-200 transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  // Main layout: Three-column layout with central image, right EXIF panel, and bottom thumbnail strip
  return (
    <motion.div
      className="fixed inset-0 flex flex-col lg:flex-row bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
    >
      {/* Main content area - Photo Viewer */}
      <div className="flex-1 relative">
        <PhotoViewer
          photo={currentPhoto}
          onClose={handleClose}
          onNavigate={handleNavigate}
        />
        
        {/* Thumbnail Strip - positioned at bottom on mobile/tablet, hidden on desktop */}
        <div className="absolute bottom-0 left-0 right-0 lg:hidden">
          <ThumbnailStrip
            photos={allPhotos}
            currentPhotoId={photoId || ''}
            onPhotoChange={handleThumbnailClick}
          />
        </div>
      </div>

      {/* Right sidebar - EXIF Panel (hidden on mobile, visible on desktop) */}
      <div className="hidden lg:block">
        <ExifPanel exif={currentPhoto.exif} />
      </div>

      {/* Bottom Thumbnail Strip for desktop */}
      <div className="hidden lg:block absolute bottom-0 left-0 right-0 lg:right-80 xl:right-96">
        <ThumbnailStrip
          photos={allPhotos}
          currentPhotoId={photoId || ''}
          onPhotoChange={handleThumbnailClick}
        />
      </div>
    </motion.div>
  );
}
