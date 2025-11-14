import React from 'react';
import { render, screen } from '@testing-library/react';
import { WaterfallGrid } from './WaterfallGrid';
import { Photo } from '@/types/photo';

// Mock the hooks and components
jest.mock('@/lib/hooks/useInfiniteScroll', () => ({
  useInfiniteScroll: jest.fn(() => ({ isBottom: false })),
}));

jest.mock('./PhotoCard', () => ({
  PhotoCard: ({ photo }: { photo: Photo }) => (
    <div data-testid={`photo-card-${photo.id}`}>{photo.title}</div>
  ),
}));

jest.mock('@/components/shared/Skeleton', () => ({
  PhotoCardSkeleton: () => <div data-testid="skeleton">Loading...</div>,
}));

jest.mock('@/components/shared/Spinner', () => ({
  Spinner: ({ text }: { text?: string }) => <div data-testid="spinner">{text}</div>,
}));

const mockPhotos: Photo[] = [
  {
    id: '1',
    title: 'Test Photo 1',
    thumbnailUrl: '/test1.jpg',
    mediumUrl: '/test1-medium.jpg',
    largeUrl: '/test1-large.jpg',
    originalUrl: '/test1-original.jpg',
    width: 1920,
    height: 1080,
    isLivePhoto: false,
    fileSize: 1024000,
    mimeType: 'image/jpeg',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    title: 'Test Photo 2',
    thumbnailUrl: '/test2.jpg',
    mediumUrl: '/test2-medium.jpg',
    largeUrl: '/test2-large.jpg',
    originalUrl: '/test2-original.jpg',
    width: 1920,
    height: 1080,
    isLivePhoto: true,
    liveVideoUrl: '/test2.mov',
    fileSize: 2048000,
    mimeType: 'image/jpeg',
    createdAt: '2025-01-02T00:00:00Z',
  },
];

describe('WaterfallGrid', () => {
  const mockOnPhotoClick = jest.fn();
  const mockOnLoadMore = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders photos in grid layout', () => {
    render(
      <WaterfallGrid
        photos={mockPhotos}
        onPhotoClick={mockOnPhotoClick}
        onLoadMore={mockOnLoadMore}
        hasMore={true}
        loading={false}
      />
    );

    expect(screen.getByTestId('photo-card-1')).toBeInTheDocument();
    expect(screen.getByTestId('photo-card-2')).toBeInTheDocument();
  });

  it('displays empty state when no photos and not loading', () => {
    render(
      <WaterfallGrid
        photos={[]}
        onPhotoClick={mockOnPhotoClick}
        onLoadMore={mockOnLoadMore}
        hasMore={false}
        loading={false}
      />
    );

    expect(screen.getByText('No photos yet')).toBeInTheDocument();
    expect(screen.getByText(/There are no photos in the gallery/)).toBeInTheDocument();
  });

  it('displays loading skeletons when loading', () => {
    render(
      <WaterfallGrid
        photos={[]}
        onPhotoClick={mockOnPhotoClick}
        onLoadMore={mockOnLoadMore}
        hasMore={true}
        loading={true}
      />
    );

    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons).toHaveLength(8);
  });

  it('displays loading spinner when loading more photos', () => {
    render(
      <WaterfallGrid
        photos={mockPhotos}
        onPhotoClick={mockOnPhotoClick}
        onLoadMore={mockOnLoadMore}
        hasMore={true}
        loading={true}
      />
    );

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.getByText('Loading more photos...')).toBeInTheDocument();
  });

  it('displays end message when no more photos to load', () => {
    render(
      <WaterfallGrid
        photos={mockPhotos}
        onPhotoClick={mockOnPhotoClick}
        onLoadMore={mockOnLoadMore}
        hasMore={false}
        loading={false}
      />
    );

    expect(screen.getByText("You've reached the end")).toBeInTheDocument();
  });

  it('does not display end message when photos array is empty', () => {
    render(
      <WaterfallGrid
        photos={[]}
        onPhotoClick={mockOnPhotoClick}
        onLoadMore={mockOnLoadMore}
        hasMore={false}
        loading={false}
      />
    );

    expect(screen.queryByText("You've reached the end")).not.toBeInTheDocument();
  });
});
