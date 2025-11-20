import React, { useRef, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Camera, Upload, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/lib/hooks/useTheme';

interface GalleryInfoProps {
  className?: string;
  onFilesSelected?: (files: File[]) => void;
}

/**
 * GalleryInfo Component
 * 
 * Displays gallery information as the first card in the waterfall grid.
 * Features:
 * - Consistent styling with PhotoCard
 * - Gallery name, description, and icon
 * - Upload button with file selection dialog
 * - Drag-and-drop upload support
 * - Theme toggle button
 * - Responsive design
 * 
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5
 */
export const GalleryInfo: React.FC<GalleryInfoProps> = ({ className, onFilesSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { theme, toggleTheme } = useTheme();

  /**
   * Handle upload button click - trigger file input
   */
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Handle file selection from input dialog
   */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0 && onFilesSelected) {
      const fileArray = Array.from(files);
      onFilesSelected(fileArray);
      // Reset input to allow selecting the same file again
      event.target.value = '';
    }
  };

  /**
   * Handle drag enter event
   */
  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  /**
   * Handle drag over event
   */
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  /**
   * Handle drag leave event
   */
  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  /**
   * Handle drop event
   */
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    const files = event.dataTransfer.files;
    if (files && files.length > 0 && onFilesSelected) {
      // Filter for image files only
      const imageFiles = Array.from(files).filter((file) =>
        file.type.startsWith('image/')
      );
      
      if (imageFiles.length > 0) {
        onFilesSelected(imageFiles);
      }
    }
  };

  return (
    <Card
      data-testid="gallery-info"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        // Base card styling matching PhotoCard
        'group relative overflow-hidden rounded-lg',
        'bg-card border-border transition-all duration-300',
        'hover:shadow-xl',
        // Fixed height for waterfall layout
        'h-80',
        // Flex layout for content
        'flex flex-col',
        // Drag state styling
        isDragging && 'border-primary border-2 bg-primary/5',
        className
      )}
    >
      <CardHeader className="flex-1 flex flex-col justify-between p-4 sm:p-6 relative">
        {/* Theme Toggle Button - Top Right */}
        <button
          onClick={(e) => toggleTheme(e)}
          className={cn(
            'absolute top-4 right-4',
            'inline-flex items-center justify-center',
            'w-9 h-9 rounded-md',
            'bg-secondary hover:bg-secondary/80',
            'text-secondary-foreground',
            'transition-colors duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
          )}
          aria-label={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
          data-testid="theme-toggle-button"
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4" />
          ) : (
            <Sun className="w-4 h-4" />
          )}
        </button>

        {/* Gallery Icon and Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
            <Camera className="w-6 h-6 text-primary" />
          </div>
          
          <div>
            <CardTitle className="text-xl sm:text-2xl mb-2">
              照片图库
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              {isDragging
                ? '松开鼠标上传照片...'
                : '记录生活中的美好瞬间，浏览照片并查看详细的 EXIF 信息。'}
            </CardDescription>
          </div>
        </div>

        {/* Upload Button */}
        <button
          onClick={handleUploadClick}
          className={cn(
            'mt-4 w-full flex items-center justify-center gap-2',
            'px-4 py-3 rounded-md',
            'bg-primary text-primary-foreground',
            'hover:bg-primary/90 transition-colors',
            'font-medium text-sm',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
          )}
          data-testid="upload-button"
        >
          <Upload className="w-4 h-4" />
          上传照片
        </button>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
          data-testid="file-input"
        />
      </CardHeader>

      {/* Drag overlay indicator */}
      {isDragging && (
        <div
          className={cn(
            'absolute inset-0 pointer-events-none',
            'bg-primary/10 backdrop-blur-sm',
            'flex items-center justify-center',
            'border-2 border-dashed border-primary rounded-lg'
          )}
        >
          <div className="text-center">
            <Upload className="w-12 h-12 text-primary mx-auto mb-2" />
            <p className="text-primary font-semibold">松开上传照片</p>
          </div>
        </div>
      )}
    </Card>
  );
};

export default GalleryInfo;
