/**
 * Verification file for gallery components
 * This file imports all gallery components to verify they compile correctly
 */

import { PhotoCard } from './PhotoCard';
import { WaterfallGrid } from './WaterfallGrid';
import { GalleryInfo } from './GalleryInfo';

// Re-export to verify
export { PhotoCard, WaterfallGrid, GalleryInfo };

// Type check
const _typeCheck = {
  PhotoCard,
  WaterfallGrid,
  GalleryInfo,
};

export default _typeCheck;
