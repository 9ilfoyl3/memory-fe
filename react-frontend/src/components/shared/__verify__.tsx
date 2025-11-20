/**
 * Verification file for shared components
 * This file ensures all shared components can be imported and used correctly
 */

import React from 'react';
import {
  Skeleton,
  PhotoCardSkeleton,
  ExifPanelSkeleton,
  ThumbnailStripSkeleton,
  Spinner,
  InlineSpinner,
  UploadProgress,
  MultiUploadProgress,
  UploadProgressToast,
  ImageLoadProgress,
  LazyImage,
  LazyBackgroundImage,
} from './index';

/**
 * Verification component that uses all shared components
 * This ensures all imports and exports are working correctly
 */
export const SharedComponentsVerification: React.FC = () => {
  return (
    <div className="space-y-8 p-8">
      <section>
        <h2 className="text-xl font-bold mb-4">Skeleton Components</h2>
        <div className="space-y-4">
          <Skeleton className="w-full h-20" />
          <Skeleton variant="circular" width={40} height={40} />
          <Skeleton variant="text" width="80%" />
          <PhotoCardSkeleton />
          <ExifPanelSkeleton />
          <ThumbnailStripSkeleton />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Spinner Components</h2>
        <div className="space-y-4">
          <Spinner size="sm" />
          <Spinner size="md" text="Loading..." />
          <Spinner size="lg" centered />
          <InlineSpinner />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Upload Components</h2>
        <div className="space-y-4">
          <UploadProgress
            progress={50}
            fileName="test.jpg"
            status="uploading"
          />
          <MultiUploadProgress
            uploads={[
              { id: '1', fileName: 'photo1.jpg', progress: 50, status: 'uploading' },
              { id: '2', fileName: 'photo2.jpg', progress: 100, status: 'success' },
            ]}
          />
          <UploadProgressToast />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Image Components</h2>
        <div className="space-y-4">
          <ImageLoadProgress
            percentage={75}
            loaded={1500000}
            total={2000000}
            isLoading={true}
          />
          <LazyImage
            src="/placeholder.svg"
            alt="Test image"
            className="w-64 h-64"
          />
          <LazyBackgroundImage
            src="/placeholder.svg"
            className="w-64 h-64 bg-cover"
          >
            <div>Background content</div>
          </LazyBackgroundImage>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Full Page Components</h2>
        {/* Commented out to avoid blocking the page */}
        {/* <FullPageSpinner text="Loading application..." /> */}
      </section>
    </div>
  );
};

export default SharedComponentsVerification;
