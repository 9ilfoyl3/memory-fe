/**
 * API Client for Photo Gallery
 * Handles all HTTP requests to the backend API with caching support and retry mechanism
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { setupCache, buildWebStorage } from 'axios-cache-interceptor';
import axiosRetry from 'axios-retry';
import type {
  Photo,
  PaginatedResponse,
  PhotoQueryParams,
  UploadResponse,
  ApiError,
} from '@/types/photo';

/**
 * Base API URL - points to the NestJS backend
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * Create and configure Axios instance
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Setup cache interceptor with stale-while-revalidate strategy
 * Uses browser's sessionStorage for cache persistence
 */
const apiClient = setupCache(axiosInstance, {
  ttl: 5 * 60 * 1000, // Cache for 5 minutes
  interpretHeader: false, // Don't use cache-control headers from server
  methods: ['get'], // Only cache GET requests
  cachePredicate: {
    statusCheck: (status) => status >= 200 && status < 300, // Only cache successful responses
  },
  storage: typeof window !== 'undefined' 
    ? buildWebStorage(sessionStorage, 'axios-cache:') 
    : undefined, // Use sessionStorage in browser, undefined in SSR
  // Stale-while-revalidate configuration
  staleIfError: true, // Return stale cache if request fails
  etag: true, // Support ETag headers for conditional requests
  modifiedSince: true, // Support Last-Modified headers
});

/**
 * Configure retry mechanism for network errors
 * Automatically retries failed requests with exponential backoff
 */
axiosRetry(apiClient, {
  retries: 3, // Retry up to 3 times
  retryDelay: axiosRetry.exponentialDelay, // Exponential backoff: 1s, 2s, 4s
  retryCondition: (error) => {
    // Retry on network errors or 5xx server errors
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response?.status !== undefined && error.response.status >= 500)
    );
  },
  onRetry: (retryCount, error, requestConfig) => {
    console.log(
      `[API Retry] Attempt ${retryCount} for ${requestConfig.method?.toUpperCase()} ${requestConfig.url}`
    );
  },
  shouldResetTimeout: true, // Reset timeout between retries
});

/**
 * Request interceptor
 * Adds authentication tokens and logs requests in development
 */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Log requests in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.params);
    }

    // Add authentication token if available
    // const token = localStorage.getItem('auth_token');
    // if (token && config.headers) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }

    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor
 * Handles errors and logs responses in development
 */
apiClient.interceptors.response.use(
  (response) => {
    // Log responses in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Response] ${response.config.url}`, response.data);
    }
    return response;
  },
  (error: AxiosError<ApiError>) => {
    // Log errors
    console.error('[API Response Error]', error.response?.data || error.message);

    // Handle specific error cases
    if (error.response) {
      // Server responded with error status
      const apiError = error.response.data;
      
      switch (error.response.status) {
        case 401:
          // Unauthorized - redirect to login if needed
          console.error('Unauthorized access');
          break;
        case 403:
          // Forbidden
          console.error('Access forbidden');
          break;
        case 404:
          // Not found
          console.error('Resource not found');
          break;
        case 500:
          // Server error
          console.error('Server error occurred');
          break;
        default:
          console.error('API error:', apiError?.message || 'Unknown error');
      }
    } else if (error.request) {
      // Request made but no response received
      console.error('No response from server. Please check your connection.');
    } else {
      // Error in request setup
      console.error('Request setup error:', error.message);
    }

    return Promise.reject(error);
  }
);

/**
 * Backend response wrapper from TransformInterceptor
 */
interface BackendResponse<T> {
  data: T;
  statusCode: number;
  timestamp: string;
  path: string;
}

/**
 * Photo API methods
 */
export const photosApi = {
  /**
   * Get paginated list of photos
   * @param params - Query parameters for pagination and sorting
   * @returns Paginated response with photos
   */
  async getPhotos(params?: PhotoQueryParams & { forceRefresh?: boolean }): Promise<PaginatedResponse<Photo>> {
    try {
      const response = await apiClient.get<BackendResponse<PaginatedResponse<Photo>>>('/photos', {
        params: {
          page: params?.page || 1,
          limit: params?.limit || 20,
          sortBy: params?.sortBy || 'createdAt',
          order: params?.order || 'DESC',
          // Add timestamp to bypass cache if forceRefresh is true
          ...(params?.forceRefresh && { _t: Date.now() }),
        },
        cache: params?.forceRefresh ? false : {
          ttl: 5 * 60 * 1000, // Cache for 5 minutes
          interpretHeader: false,
        },
      });
      // Extract the actual data from the backend response wrapper
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch photos:', error);
      throw error;
    }
  },

  /**
   * Get a single photo by ID
   * @param id - Photo ID
   * @returns Photo details with EXIF data
   */
  async getPhotoById(id: string): Promise<Photo> {
    try {
      const response = await apiClient.get<BackendResponse<Photo>>(`/photos/${id}`, {
        cache: {
          ttl: 10 * 60 * 1000, // Cache photo details for 10 minutes (longer than list)
          interpretHeader: false,
        },
      });
      // Extract the actual data from the backend response wrapper
      return response.data.data;
    } catch (error) {
      console.error(`Failed to fetch photo ${id}:`, error);
      throw error;
    }
  },

  /**
   * Upload a single photo
   * @param file - File to upload
   * @param title - Optional title for the photo
   * @param description - Optional description for the photo
   * @returns Upload response with photo details
   */
  async uploadPhoto(
    file: File,
    title?: string,
    description?: string
  ): Promise<UploadResponse> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      if (title) {
        formData.append('title', title);
      }
      
      if (description) {
        formData.append('description', description);
      }

      const response = await apiClient.post<BackendResponse<UploadResponse>>('/photos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // Track upload progress if needed
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log(`Upload progress: ${percentCompleted}%`);
          }
        },
      });

      // Extract the actual data from the backend response wrapper
      return response.data.data;
    } catch (error) {
      console.error('Failed to upload photo:', error);
      throw error;
    }
  },

  /**
   * Upload multiple photos in batch
   * @param files - Array of files to upload
   * @returns Array of upload responses
   */
  async uploadPhotos(files: File[]): Promise<UploadResponse[]> {
    try {
      const formData = new FormData();
      
      files.forEach((file) => {
        formData.append('files', file);
      });

      const response = await apiClient.post<BackendResponse<UploadResponse[]>>(
        '/photos/upload/batch',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 60000, // 60 seconds for batch upload
        }
      );

      // Extract the actual data from the backend response wrapper
      return response.data.data;
    } catch (error) {
      console.error('Failed to upload photos:', error);
      throw error;
    }
  },

  /**
   * Delete a photo by ID
   * @param id - Photo ID to delete
   */
  async deletePhoto(id: string): Promise<void> {
    try {
      await apiClient.delete(`/photos/${id}`);
    } catch (error) {
      console.error(`Failed to delete photo ${id}:`, error);
      throw error;
    }
  },
};

/**
 * Export the configured axios instance for custom requests
 */
export default apiClient;

/**
 * Helper function to check if an error is an API error
 */
export function isApiError(error: unknown): error is AxiosError<ApiError> {
  return axios.isAxiosError(error) && error.response !== undefined;
}

/**
 * Helper function to extract error message from API error
 */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.response?.data?.message || 'An error occurred';
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unknown error occurred';
}
