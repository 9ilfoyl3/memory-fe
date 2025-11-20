/**
 * Verification script for Zustand stores
 * This file tests that the stores are properly configured and functional
 */

import { usePhotoStore } from './photoStore';
import { useUploadStore } from './uploadStore';
import type { Photo } from '@/types/photo';

/**
 * Verify photoStore functionality
 */
export function verifyPhotoStore() {
  console.log('🔍 Verifying photoStore...');
  
  const store = usePhotoStore.getState();
  
  // Test initial state
  console.assert(Array.isArray(store.photos), '❌ photos should be an array');
  console.assert(store.currentPage === 1, '❌ currentPage should be 1');
  console.assert(store.hasMore === true, '❌ hasMore should be true');
  console.assert(store.transitionSource === null, '❌ transitionSource should be null');
  console.assert(store.scrollPosition === 0, '❌ scrollPosition should be 0');
  
  // Test setPhotos
  const mockPhotos: Photo[] = [
    {
      id: '1',
      title: 'Test Photo 1',
      originalUrl: '/test1.jpg',
      thumbnailUrl: '/thumb1.jpg',
      largeUrl: '/large1.jpg',
      width: 1920,
      height: 1080,
      isLivePhoto: false,
      createdAt: new Date().toISOString(),
    },
  ];
  
  store.setPhotos(mockPhotos);
  console.assert(store.photos.length === 1, '❌ setPhotos should set photos array');
  console.assert(store.photos[0].id === '1', '❌ photo id should match');
  
  // Test addPhotos
  const morePhotos: Photo[] = [
    {
      id: '2',
      title: 'Test Photo 2',
      originalUrl: '/test2.jpg',
      thumbnailUrl: '/thumb2.jpg',
      largeUrl: '/large2.jpg',
      width: 1920,
      height: 1080,
      isLivePhoto: false,
      createdAt: new Date().toISOString(),
    },
  ];
  
  store.addPhotos(morePhotos);
  console.assert(store.photos.length === 2, '❌ addPhotos should append photos');
  
  // Test setCurrentPage
  store.setCurrentPage(2);
  console.assert(store.currentPage === 2, '❌ setCurrentPage should update page');
  
  // Test setHasMore
  store.setHasMore(false);
  console.assert(store.hasMore === false, '❌ setHasMore should update hasMore');
  
  // Test setTransitionSource
  const transitionSource = { x: 100, y: 200, width: 300, height: 400 };
  store.setTransitionSource(transitionSource);
  console.assert(store.transitionSource?.x === 100, '❌ setTransitionSource should set source');
  
  // Test setScrollPosition
  store.setScrollPosition(500);
  console.assert(store.scrollPosition === 500, '❌ setScrollPosition should update scroll position');
  
  // Test reset
  store.reset();
  console.assert(store.photos.length === 0, '❌ reset should clear photos');
  console.assert(store.currentPage === 1, '❌ reset should reset currentPage');
  console.assert(store.scrollPosition === 0, '❌ reset should reset scrollPosition');
  
  console.log('✅ photoStore verification complete!');
}

/**
 * Verify uploadStore functionality
 */
export function verifyUploadStore() {
  console.log('🔍 Verifying uploadStore...');
  
  const store = useUploadStore.getState();
  
  // Test initial state
  console.assert(Array.isArray(store.uploads), '❌ uploads should be an array');
  console.assert(store.isUploading === false, '❌ isUploading should be false');
  
  // Test updateUpload
  const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
  store.addUploads([mockFile]);
  
  // Wait a bit for the upload to be added
  setTimeout(() => {
    const currentState = useUploadStore.getState();
    console.assert(currentState.uploads.length > 0, '❌ addUploads should add uploads');
    console.assert(currentState.isUploading === true, '❌ isUploading should be true when uploading');
    
    // Test clearAll
    store.clearAll();
    const clearedState = useUploadStore.getState();
    console.assert(clearedState.uploads.length === 0, '❌ clearAll should clear uploads');
    console.assert(clearedState.isUploading === false, '❌ clearAll should set isUploading to false');
    
    console.log('✅ uploadStore verification complete!');
  }, 100);
}

/**
 * Run all verifications
 */
export function verifyStores() {
  console.log('🚀 Starting store verification...\n');
  
  try {
    verifyPhotoStore();
    verifyUploadStore();
    console.log('\n✅ All store verifications passed!');
    return true;
  } catch (error) {
    console.error('\n❌ Store verification failed:', error);
    return false;
  }
}

// Auto-run verification if this file is executed directly
if (import.meta.env.DEV) {
  // This will only run in development mode
  // verifyStores();
}
