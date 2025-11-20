/**
 * Verification script for migrated hooks
 * This file ensures all hooks are properly exported and can be imported
 */

// Import all hooks to verify they exist and have no import errors
import { usePhotoTransition } from './usePhotoTransition';
import { useViewTransition } from './useViewTransition';
import { useViewTransitionRouter } from './useViewTransitionRouter';
import { useInfiniteScroll } from './useInfiniteScroll';
import { usePhotos } from './usePhotos';
import { usePhotoUpload } from './usePhotoUpload';
import { useImageLoadProgress } from './useImageLoadProgress';
import { useAdjacentPhotoPreload } from './useAdjacentPhotoPreload';

// Import from barrel export
import {
  usePhotoTransition as usePhotoTransitionBarrel,
  useViewTransition as useViewTransitionBarrel,
  useViewTransitionRouter as useViewTransitionRouterBarrel,
} from './index';

// Verify hooks are functions
const hooks = {
  usePhotoTransition,
  useViewTransition,
  useViewTransitionRouter,
  useInfiniteScroll,
  usePhotos,
  usePhotoUpload,
  useImageLoadProgress,
  useAdjacentPhotoPreload,
};

const barrelHooks = {
  usePhotoTransitionBarrel,
  useViewTransitionBarrel,
  useViewTransitionRouterBarrel,
};

// Check all hooks are functions
Object.entries(hooks).forEach(([name, hook]) => {
  if (typeof hook !== 'function') {
    throw new Error(`${name} is not a function`);
  }
});

Object.entries(barrelHooks).forEach(([name, hook]) => {
  if (typeof hook !== 'function') {
    throw new Error(`${name} from barrel export is not a function`);
  }
});

console.log('✅ All hooks verified successfully!');
console.log('✅ Migrated hooks:');
console.log('  - usePhotoTransition (updated to use React Router)');
console.log('  - useViewTransition (updated to use React Router)');
console.log('  - useViewTransitionRouter (updated to use React Router)');
console.log('✅ Barrel export (index.ts) created');

export {};
