/**
 * TypeScript type definitions for the Photo Gallery application
 */

/**
 * Camera information from EXIF data
 */
export interface CameraInfo {
  make?: string;
  model?: string;
  lens?: string;
}

/**
 * Camera settings from EXIF data
 */
export interface CameraSettings {
  aperture?: string;
  shutterSpeed?: string;
  iso?: number;
  focalLength?: string;
}

/**
 * Geographic location coordinates
 */
export interface Location {
  lat: number;
  lng: number;
}

/**
 * Image dimensions
 */
export interface Dimensions {
  width: number;
  height: number;
}

/**
 * Metadata information from EXIF data
 */
export interface Metadata {
  dateTaken?: string;
  location?: Location;
  dimensions: Dimensions;
  fileSize: number;
}

/**
 * Complete EXIF data structure
 */
export interface ExifData {
  camera?: CameraInfo;
  settings?: CameraSettings;
  metadata?: Metadata;
}

/**
 * Photo entity representing a single photo with all its information
 */
export interface Photo {
  id: string;
  title: string;
  description?: string;
  
  // File URLs
  originalUrl: string;
  thumbnailUrl: string;
  mediumUrl?: string;
  largeUrl?: string;
  
  // Live Photo support
  isLivePhoto: boolean;
  liveVideoUrl?: string;
  
  // Image dimensions
  width: number;
  height: number;
  
  // EXIF data
  exif?: ExifData;
  
  // Timestamps
  dateTaken?: string;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

/**
 * Query parameters for fetching photos
 */
export interface PhotoQueryParams {
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'dateTaken';
  order?: 'ASC' | 'DESC';
}

/**
 * Upload response after successful photo upload
 */
export interface UploadResponse {
  id: string;
  title: string;
  thumbnailUrl: string;
  message: string;
}

/**
 * API error response structure
 */
export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path: string;
}
