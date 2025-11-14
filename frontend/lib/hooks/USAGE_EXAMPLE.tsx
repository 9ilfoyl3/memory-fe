/**
 * Example usage of photo caching hooks
 * This file demonstrates how to use the caching hooks in your components
 */

import { usePhotos, usePhoto, useInfinitePhotos } from './usePhotos';

// Example 1: Basic photo list with caching
export function PhotoListExample() {
  const { photos, meta, isLoading, isError, error } = usePhotos({
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    order: 'DESC',
  });

  if (isLoading) return <div>Loading photos...</div>;
  if (isError) return <div>Error: {error?.message}</div>;

  return (
    <div>
      <h2>Photos ({meta?.total} total)</h2>
      <div className="grid grid-cols-3 gap-4">
        {photos.map((photo) => (
          <div key={photo.id}>
            <img src={photo.thumbnailUrl} alt={photo.title} />
            <p>{photo.title}</p>
          </div>
        ))}
      </div>
      <p>
        Page {meta?.page} of {meta?.totalPages}
      </p>
    </div>
  );
}

// Example 2: Single photo detail with caching
export function PhotoDetailExample({ photoId }: { photoId: string }) {
  const { photo, isLoading, isError, mutate } = usePhoto(photoId);

  if (isLoading) return <div>Loading photo...</div>;
  if (isError) return <div>Photo not found</div>;
  if (!photo) return null;

  return (
    <div>
      <img src={photo.largeUrl} alt={photo.title} />
      <h1>{photo.title}</h1>
      <p>{photo.description}</p>
      
      {/* Manual refresh button */}
      <button onClick={() => mutate()}>Refresh</button>
      
      {photo.exif && (
        <div>
          <h3>EXIF Data</h3>
          <p>Camera: {photo.exif.camera?.make} {photo.exif.camera?.model}</p>
          <p>Aperture: {photo.exif.settings?.aperture}</p>
          <p>ISO: {photo.exif.settings?.iso}</p>
        </div>
      )}
    </div>
  );
}

// Example 3: Infinite scroll with caching
export function InfiniteScrollExample() {
  const {
    photos,
    isLoading,
    isLoadingMore,
    hasMore,
    loadMore,
    refresh,
  } = useInfinitePhotos({
    sortBy: 'createdAt',
    order: 'DESC',
  });

  if (isLoading) return <div>Loading initial photos...</div>;

  return (
    <div>
      <button onClick={refresh}>Refresh All</button>
      
      <div className="grid grid-cols-3 gap-4">
        {photos.map((photo) => (
          <div key={photo.id}>
            <img src={photo.thumbnailUrl} alt={photo.title} />
          </div>
        ))}
      </div>

      {hasMore && (
        <button onClick={loadMore} disabled={isLoadingMore}>
          {isLoadingMore ? 'Loading...' : 'Load More'}
        </button>
      )}
    </div>
  );
}
