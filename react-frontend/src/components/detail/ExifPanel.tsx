/**
 * ExifPanel Component
 * Displays EXIF metadata information for a photo in a responsive panel
 * Desktop: Right-side panel
 * Mobile: Bottom panel
 */

import React from 'react';
import { Card } from '@/components/ui/card';
import type { ExifData } from '@/types/photo';

interface ExifPanelProps {
  exif?: ExifData;
  className?: string;
}

/**
 * Format file size to human-readable format
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

/**
 * Format date to readable format
 */
const formatDate = (dateString?: string): string => {
  if (!dateString) return 'Unknown';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format location coordinates
 */
const formatLocation = (lat: number, lng: number): string => {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
};

export const ExifPanel: React.FC<ExifPanelProps> = ({ exif, className = '' }) => {
  // Always render the panel if exif object exists
  // The backend now always returns exif with at least metadata
  if (!exif) {
    return (
      <div 
        data-testid="exif-panel" 
        className={`w-full lg:w-80 xl:w-96 bg-background border-t lg:border-t-0 lg:border-l ${className}`}
      >
        <div className="lg:sticky lg:top-0 h-auto lg:h-screen overflow-y-auto p-4 lg:p-6">
          <Card className="p-4 lg:p-6">
            <div className="flex flex-col items-center justify-center text-center space-y-3">
              <svg
                className="w-12 h-12 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-sm text-muted-foreground">无EXIF信息</p>
              <p className="text-xs text-muted-foreground">
                该图片不包含元数据信息
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div 
      data-testid="exif-panel" 
      className={`w-full lg:w-80 xl:w-96 bg-background border-t lg:border-t-0 lg:border-l ${className}`}
    >
      <div className="lg:sticky lg:top-0 h-auto lg:h-screen overflow-y-auto p-4 lg:p-6">
        <div className="space-y-4 lg:space-y-6">
          <h2 className="text-base lg:text-lg font-semibold">图片信息</h2>

          {/* Camera Information */}
          {exif.camera && (exif.camera.make || exif.camera.model || exif.camera.lens) && (
            <Card className="p-3 lg:p-4">
              <div className="flex items-center gap-2 mb-2 lg:mb-3">
                <svg
                  className="w-4 h-4 lg:w-5 lg:h-5 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <h3 className="font-medium text-sm lg:text-base">相机信息</h3>
              </div>
              <div className="space-y-1.5 lg:space-y-2 text-xs lg:text-sm">
                {exif.camera.make && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">品牌</span>
                    <span className="font-medium text-right">{exif.camera.make}</span>
                  </div>
                )}
                {exif.camera.model && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">型号</span>
                    <span className="font-medium text-right">{exif.camera.model}</span>
                  </div>
                )}
                {exif.camera.lens && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">镜头</span>
                    <span className="font-medium text-right break-all">{exif.camera.lens}</span>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Camera Settings */}
          {exif.settings && (exif.settings.aperture || exif.settings.shutterSpeed || exif.settings.iso || exif.settings.focalLength) && (
            <Card className="p-3 lg:p-4">
              <div className="flex items-center gap-2 mb-2 lg:mb-3">
                <svg
                  className="w-4 h-4 lg:w-5 lg:h-5 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                  />
                </svg>
                <h3 className="font-medium text-sm lg:text-base">拍摄参数</h3>
              </div>
              <div className="space-y-1.5 lg:space-y-2 text-xs lg:text-sm">
                {exif.settings.aperture && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">光圈</span>
                    <span className="font-medium">{exif.settings.aperture}</span>
                  </div>
                )}
                {exif.settings.shutterSpeed && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">快门速度</span>
                    <span className="font-medium">{exif.settings.shutterSpeed}</span>
                  </div>
                )}
                {exif.settings.iso && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">ISO</span>
                    <span className="font-medium">{exif.settings.iso}</span>
                  </div>
                )}
                {exif.settings.focalLength && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">焦距</span>
                    <span className="font-medium">{exif.settings.focalLength}</span>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Metadata */}
          {exif.metadata && (
            <Card className="p-3 lg:p-4">
              <div className="flex items-center gap-2 mb-2 lg:mb-3">
                <svg
                  className="w-4 h-4 lg:w-5 lg:h-5 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="font-medium text-sm lg:text-base">元数据</h3>
              </div>
              <div className="space-y-1.5 lg:space-y-2 text-xs lg:text-sm">
                {exif.metadata.dateTaken && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">拍摄时间</span>
                    <span className="font-medium text-right">
                      {formatDate(exif.metadata.dateTaken)}
                    </span>
                  </div>
                )}
                {exif.metadata.dimensions && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">尺寸</span>
                    <span className="font-medium">
                      {exif.metadata.dimensions.width} × {exif.metadata.dimensions.height}
                    </span>
                  </div>
                )}
                {exif.metadata.fileSize && (
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">文件大小</span>
                    <span className="font-medium">{formatFileSize(exif.metadata.fileSize)}</span>
                  </div>
                )}
                {exif.metadata.location && (
                  <div className="flex flex-col gap-1">
                    <span className="text-muted-foreground">拍摄位置</span>
                    <span className="font-medium text-xs break-all">
                      {formatLocation(exif.metadata.location.lat, exif.metadata.location.lng)}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
