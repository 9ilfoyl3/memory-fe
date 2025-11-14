# Photo Store

Zustand state management for the photo gallery application.

## Usage

```typescript
import { usePhotoStore } from '@/lib/store/photoStore';

// In a component
function MyComponent() {
  const photos = usePhotoStore((state) => state.photos);
  const currentPage = usePhotoStore((state) => state.currentPage);
  const hasMore = usePhotoStore((state) => state.hasMore);
  const setPhotos = usePhotoStore((state) => state.setPhotos);
  const addPhotos = usePhotoStore((state) => state.addPhotos);
  
  // Load initial photos
  useEffect(() => {
    const loadPhotos = async () => {
      const response = await getPhotos({ page: 1, limit: 20 });
      setPhotos(response.data);
      setHasMore(response.meta.page < response.meta.totalPages);
    };
    loadPhotos();
  }, []);
  
  // Load more photos (infinite scroll)
  const handleLoadMore = async () => {
    const nextPage = currentPage + 1;
    const response = await getPhotos({ page: nextPage, limit: 20 });
    addPhotos(response.data);
    setCurrentPage(nextPage);
    setHasMore(response.meta.page < response.meta.totalPages);
  };
  
  return (
    <div>
      {photos.map(photo => (
        <PhotoCard key={photo.id} photo={photo} />
      ))}
    </div>
  );
}
```

## Store State

- `photos`: Array of photo objects
- `currentPage`: Current pagination page number
- `hasMore`: Boolean indicating if more photos are available
- `transitionSource`: Position and dimensions for page transition animations

## Actions

- `setPhotos(photos)`: Replace entire photos array
- `addPhotos(photos)`: Append photos to existing array
- `setCurrentPage(page)`: Update current page number
- `setHasMore(hasMore)`: Update hasMore flag
- `setTransitionSource(source)`: Set transition animation source
- `reset()`: Reset store to initial state
