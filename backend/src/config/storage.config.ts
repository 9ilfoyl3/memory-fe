import { join } from 'path';

export const storageConfig = {
  uploadDir: join(process.cwd(), 'uploads'),
  directories: {
    originals: 'originals',
    thumbnails: 'thumbnails',
    medium: 'medium',
    large: 'large',
    liveVideos: 'live-videos',
  },
  sizes: {
    thumbnail: { width: 400 },
    medium: { width: 1200 },
    large: { width: 2400 },
  },
  allowedMimeTypes: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/heic',
    'image/heif',
    'image/webp',
  ],
  maxFileSize: 50 * 1024 * 1024, // 50MB
};
