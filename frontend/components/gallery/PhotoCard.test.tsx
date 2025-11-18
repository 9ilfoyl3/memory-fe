import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PhotoCard } from './PhotoCard';
import { Photo } from '@/types/photo';

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    const { fill, priority, blurDataURL, placeholder, onError, ...rest } = props;
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...rest} loading={priority ? 'eager' : 'lazy'} onError={onError} />;
  },
}));

// Mock framer-motion
jest.mock('framer-motion', () => {
  const MotionDiv = React.forwardRef(({ children, onClick, layoutId, transition, ...props }: any, ref: any) => (
    <div ref={ref} onClick={onClick} data-layout-id={layoutId} {...props}>
      {children}
    </div>
  ));
  MotionDiv.displayName = 'MotionDiv';
  
  return {
    motion: {
      div: MotionDiv,
    },
  };
});

const mockPhoto: Photo = {
  id: '1',
  title: 'Test Photo',
  thumbnailUrl: '/test.jpg',
  mediumUrl: '/test-medium.jpg',
  largeUrl: '/test-large.jpg',
  originalUrl: '/test-original.jpg',
  width: 1920,
  height: 1080,
  isLivePhoto: false,
  fileSize: 1024000,
  mimeType: 'image/jpeg',
  createdAt: '2025-01-01T00:00:00Z',
  dateTaken: '2025-01-01T12:00:00Z',
};

const mockLivePhoto: Photo = {
  ...mockPhoto,
  id: '2',
  title: 'Live Photo',
  isLivePhoto: true,
  liveVideoUrl: '/test.mov',
};

describe('PhotoCard', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders photo with title', () => {
    render(<PhotoCard photo={mockPhoto} onClick={mockOnClick} />);

    const image = screen.getByAltText('Test Photo');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', '/test.jpg');
  });

  it('calls onClick with element reference when clicked', () => {
    const { container } = render(<PhotoCard photo={mockPhoto} onClick={mockOnClick} />);

    const card = container.querySelector('[data-layout-id="photo-1"]');
    fireEvent.click(card!);

    expect(mockOnClick).toHaveBeenCalledTimes(1);
    expect(mockOnClick).toHaveBeenCalledWith(expect.any(HTMLElement));
  });

  it('displays live photo indicator for live photos', () => {
    render(<PhotoCard photo={mockLivePhoto} onClick={mockOnClick} />);

    // Check for Video icon (lucide-react renders as svg)
    const videoIcon = screen.getByAltText('Live Photo').parentElement?.querySelector('svg');
    expect(videoIcon).toBeInTheDocument();
  });

  it('does not display live photo indicator for regular photos', () => {
    render(<PhotoCard photo={mockPhoto} onClick={mockOnClick} />);

    // Check that Video icon is not present
    const videoIcon = screen.getByAltText('Test Photo').parentElement?.querySelector('svg');
    expect(videoIcon).not.toBeInTheDocument();
  });

  it('maintains aspect ratio based on photo dimensions', () => {
    const { container } = render(<PhotoCard photo={mockPhoto} onClick={mockOnClick} />);

    const card = container.firstChild as HTMLElement;
    const aspectRatio = mockPhoto.width / mockPhoto.height;
    
    expect(card).toHaveStyle({ aspectRatio: aspectRatio.toString() });
  });

  it('uses priority loading for above-the-fold images', () => {
    render(<PhotoCard photo={mockPhoto} onClick={mockOnClick} priority={true} />);

    const image = screen.getByAltText('Test Photo');
    expect(image).toHaveAttribute('loading', 'eager');
  });

  it('uses lazy loading for below-the-fold images', () => {
    render(<PhotoCard photo={mockPhoto} onClick={mockOnClick} priority={false} />);

    const image = screen.getByAltText('Test Photo');
    expect(image).toHaveAttribute('loading', 'lazy');
  });
});
