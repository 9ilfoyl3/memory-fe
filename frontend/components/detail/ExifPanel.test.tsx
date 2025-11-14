import React from 'react';
import { render, screen } from '@testing-library/react';
import { ExifPanel } from './ExifPanel';
import { ExifData } from '@/types/photo';

const mockExifData: ExifData = {
  camera: {
    make: 'FUJIFILM',
    model: 'X-T5',
    lens: 'XF50mmF1.4 R LM WR',
  },
  settings: {
    aperture: 'f/1.4',
    shutterSpeed: '1/250',
    iso: 200,
    focalLength: '50mm',
  },
  metadata: {
    dateTaken: '2025-01-15T14:30:00Z',
    location: { lat: 31.1433, lng: 121.6580 },
    dimensions: { width: 4000, height: 3000 },
    fileSize: 8388608,
  },
};

describe('ExifPanel', () => {
  it('displays camera information when available', () => {
    render(<ExifPanel exif={mockExifData} />);

    expect(screen.getByText('相机信息')).toBeInTheDocument();
    expect(screen.getByText('FUJIFILM')).toBeInTheDocument();
    expect(screen.getByText('X-T5')).toBeInTheDocument();
    expect(screen.getByText('XF50mmF1.4 R LM WR')).toBeInTheDocument();
  });

  it('displays camera settings when available', () => {
    render(<ExifPanel exif={mockExifData} />);

    expect(screen.getByText('拍摄参数')).toBeInTheDocument();
    expect(screen.getByText('f/1.4')).toBeInTheDocument();
    expect(screen.getByText('1/250')).toBeInTheDocument();
    expect(screen.getByText('200')).toBeInTheDocument();
    expect(screen.getByText('50mm')).toBeInTheDocument();
  });

  it('displays metadata information when available', () => {
    render(<ExifPanel exif={mockExifData} />);

    expect(screen.getByText('元数据')).toBeInTheDocument();
    expect(screen.getByText('4000 × 3000')).toBeInTheDocument();
    expect(screen.getByText('8.00 MB')).toBeInTheDocument();
  });

  it('formats file size correctly', () => {
    const exifWithDifferentSizes = [
      { ...mockExifData, metadata: { ...mockExifData.metadata!, fileSize: 1024 } },
      { ...mockExifData, metadata: { ...mockExifData.metadata!, fileSize: 1048576 } },
      { ...mockExifData, metadata: { ...mockExifData.metadata!, fileSize: 1073741824 } },
    ];

    const { rerender } = render(<ExifPanel exif={exifWithDifferentSizes[0]} />);
    expect(screen.getByText('1.00 KB')).toBeInTheDocument();

    rerender(<ExifPanel exif={exifWithDifferentSizes[1]} />);
    expect(screen.getByText('1.00 MB')).toBeInTheDocument();

    rerender(<ExifPanel exif={exifWithDifferentSizes[2]} />);
    expect(screen.getByText('1.00 GB')).toBeInTheDocument();
  });

  it('displays location coordinates when available', () => {
    render(<ExifPanel exif={mockExifData} />);

    expect(screen.getByText(/31.1433°N, 121.6580°E/)).toBeInTheDocument();
  });

  it('displays empty state when no EXIF data', () => {
    render(<ExifPanel />);

    expect(screen.getByText('无EXIF信息')).toBeInTheDocument();
    expect(screen.getByText('该图片不包含元数据信息')).toBeInTheDocument();
  });

  it('displays empty state when EXIF data is empty object', () => {
    render(<ExifPanel exif={{}} />);

    expect(screen.getByText('无EXIF信息')).toBeInTheDocument();
  });

  it('displays only available sections', () => {
    const partialExif: ExifData = {
      camera: {
        make: 'Canon',
        model: 'EOS R5',
      },
    };

    render(<ExifPanel exif={partialExif} />);

    expect(screen.getByText('相机信息')).toBeInTheDocument();
    expect(screen.getByText('Canon')).toBeInTheDocument();
    expect(screen.queryByText('拍摄参数')).not.toBeInTheDocument();
    expect(screen.queryByText('元数据')).not.toBeInTheDocument();
  });

  it('handles missing optional fields gracefully', () => {
    const minimalExif: ExifData = {
      settings: {
        iso: 400,
      },
    };

    render(<ExifPanel exif={minimalExif} />);

    expect(screen.getByText('拍摄参数')).toBeInTheDocument();
    expect(screen.getByText('400')).toBeInTheDocument();
    expect(screen.queryByText('光圈')).not.toBeInTheDocument();
  });
});
