/**
 * Image utility functions for optimization
 * Provides blur placeholder generation and image preloading
 */

/**
 * Generate a simple blur data URL for image placeholders
 * This creates a tiny 1x1 pixel base64 encoded image
 * 
 * @param _width - Image width (for aspect ratio calculation, currently unused)
 * @param _height - Image height (for aspect ratio calculation, currently unused)
 * @returns Base64 encoded blur data URL
 */
export function generateBlurDataURL(_width: number = 1, _height: number = 1): string {
  // Create a simple gray blur placeholder
  // This is a 1x1 pixel gray image in base64
  const blurDataURL = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMSIgaGVpZ2h0PSIxIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNlNWU3ZWIiLz48L3N2Zz4=';
  
  return blurDataURL;
}

/**
 * Generate a shimmer effect blur data URL
 * Creates an animated shimmer placeholder for better UX
 * Note: In Vite/React, we don't have Buffer, so we use btoa instead
 * 
 * @param width - Image width
 * @param height - Image height
 * @returns Base64 encoded shimmer SVG
 */
export function generateShimmerDataURL(width: number, height: number): string {
  const shimmer = `
    <svg width="${width}" height="${height}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
      <defs>
        <linearGradient id="g">
          <stop stop-color="#e5e7eb" offset="20%" />
          <stop stop-color="#f3f4f6" offset="50%" />
          <stop stop-color="#e5e7eb" offset="70%" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="#e5e7eb" />
      <rect id="r" width="${width}" height="${height}" fill="url(#g)" />
      <animate xlink:href="#r" attributeName="x" from="-${width}" to="${width}" dur="1s" repeatCount="indefinite"  />
    </svg>
  `;

  // Use btoa instead of Buffer for browser environment
  const base64 = btoa(shimmer);
  return `data:image/svg+xml;base64,${base64}`;
}

/**
 * Preload an image by creating an Image object
 * Useful for preloading adjacent photos in detail view
 * 
 * @param src - Image source URL
 * @returns Promise that resolves when image is loaded
 */
export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Preload multiple images
 * 
 * @param sources - Array of image source URLs
 * @returns Promise that resolves when all images are loaded
 */
export async function preloadImages(sources: string[]): Promise<void> {
  await Promise.all(sources.map(src => preloadImage(src)));
}
