/**
 * Alibaba Cloud OSS Configuration
 *
 * Configuration for OSS (Object Storage Service) integration.
 * Provides settings for connecting to Alibaba Cloud OSS and managing file storage.
 */

export interface OSSConfig {
  region: string;
  accessKeyId: string;
  accessKeySecret: string;
  bucket: string;
  endpoint?: string;
  secure?: boolean;
  timeout?: number;
}

/**
 * Get OSS configuration from environment variables
 */
export const getOSSConfig = (): OSSConfig => {
  const config: OSSConfig = {
    region: process.env.OSS_REGION || 'oss-cn-shanghai',
    accessKeyId: process.env.OSS_ACCESS_KEY_ID || '',
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || '',
    bucket: process.env.OSS_BUCKET || '',
    secure: true,
    timeout: 60000, // 60 seconds
  };

  // Validate required fields
  if (!config.accessKeyId || !config.accessKeySecret || !config.bucket) {
    throw new Error(
      'OSS configuration is incomplete. Please set OSS_ACCESS_KEY_ID, OSS_ACCESS_KEY_SECRET, and OSS_BUCKET environment variables.',
    );
  }

  return config;
};

/**
 * OSS directory structure
 */
export const ossDirectories = {
  originals: 'originals',
  thumbnails: 'thumbnails',
  medium: 'medium',
  large: 'large',
  liveVideos: 'live-videos',
};

/**
 * Image size configurations
 */
export const imageSizes = {
  thumbnail: { width: 400 },
  medium: { width: 1200 },
  large: { width: 2400 },
};
