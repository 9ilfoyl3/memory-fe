import { Photo } from '../entities/photo.entity';
import { StorageService } from '../../storage/storage.service';

export class PhotoResponseDto {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  mediumUrl?: string;
  largeUrl?: string;
  originalUrl: string;
  isLivePhoto: boolean;
  liveVideoUrl?: string;
  width: number;
  height: number;
  fileSize: number;
  mimeType: string;
  exif?: ExifDataDto;
  dateTaken?: Date;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(photo: Photo, baseUrl: string = ''): PhotoResponseDto {
    const response = new PhotoResponseDto();
    response.id = photo.id;
    response.title = photo.title;
    response.description = photo.description;
    response.thumbnailUrl = `${baseUrl}${photo.thumbnailPath}`;
    response.mediumUrl = photo.mediumPath
      ? `${baseUrl}${photo.mediumPath}`
      : undefined;
    response.largeUrl = photo.largePath
      ? `${baseUrl}${photo.largePath}`
      : undefined;
    response.originalUrl = `${baseUrl}${photo.originalPath}`;
    response.isLivePhoto = photo.isLivePhoto;
    response.liveVideoUrl = photo.liveVideoPath
      ? `${baseUrl}${photo.liveVideoPath}`
      : undefined;
    response.width = photo.width;
    response.height = photo.height;
    response.fileSize = Number(photo.fileSize);
    response.mimeType = photo.mimeType;
    response.dateTaken = photo.dateTaken;
    response.createdAt = photo.createdAt;
    response.updatedAt = photo.updatedAt;

    // 构建EXIF数据 - 始终包含metadata，即使没有相机信息
    response.exif = {
      camera:
        photo.cameraMake || photo.cameraModel || photo.lensModel
          ? {
              make: photo.cameraMake || undefined,
              model: photo.cameraModel || undefined,
              lens: photo.lensModel || undefined,
            }
          : undefined,
      settings:
        photo.aperture || photo.shutterSpeed || photo.iso || photo.focalLength
          ? {
              aperture: photo.aperture ? `f/${photo.aperture}` : undefined,
              shutterSpeed: photo.shutterSpeed || undefined,
              iso: photo.iso || undefined,
              focalLength: photo.focalLength
                ? `${photo.focalLength}mm`
                : undefined,
            }
          : undefined,
      metadata: {
        dateTaken: photo.dateTaken || undefined,
        location:
          photo.latitude && photo.longitude
            ? {
                lat: Number(photo.latitude),
                lng: Number(photo.longitude),
              }
            : undefined,
        dimensions: {
          width: photo.width,
          height: photo.height,
        },
        fileSize: Number(photo.fileSize),
      },
    };

    return response;
  }

  static fromEntityWithOSS(
    photo: Photo,
    storageService: StorageService,
  ): PhotoResponseDto {
    const response = new PhotoResponseDto();
    response.id = photo.id;
    response.title = photo.title;
    response.description = photo.description;
    response.thumbnailUrl = storageService.getPublicUrl(photo.thumbnailPath);
    response.mediumUrl = photo.mediumPath
      ? storageService.getPublicUrl(photo.mediumPath)
      : undefined;
    response.largeUrl = photo.largePath
      ? storageService.getPublicUrl(photo.largePath)
      : undefined;
    response.originalUrl = storageService.getPublicUrl(photo.originalPath);
    response.isLivePhoto = photo.isLivePhoto;
    response.liveVideoUrl = photo.liveVideoPath
      ? storageService.getPublicUrl(photo.liveVideoPath)
      : undefined;
    response.width = photo.width;
    response.height = photo.height;
    response.fileSize = Number(photo.fileSize);
    response.mimeType = photo.mimeType;
    response.dateTaken = photo.dateTaken;
    response.createdAt = photo.createdAt;
    response.updatedAt = photo.updatedAt;

    // 构建EXIF数据 - 始终包含metadata，即使没有相机信息
    response.exif = {
      camera:
        photo.cameraMake || photo.cameraModel || photo.lensModel
          ? {
              make: photo.cameraMake || undefined,
              model: photo.cameraModel || undefined,
              lens: photo.lensModel || undefined,
            }
          : undefined,
      settings:
        photo.aperture || photo.shutterSpeed || photo.iso || photo.focalLength
          ? {
              aperture: photo.aperture ? `f/${photo.aperture}` : undefined,
              shutterSpeed: photo.shutterSpeed || undefined,
              iso: photo.iso || undefined,
              focalLength: photo.focalLength
                ? `${photo.focalLength}mm`
                : undefined,
            }
          : undefined,
      metadata: {
        dateTaken: photo.dateTaken || undefined,
        location:
          photo.latitude && photo.longitude
            ? {
                lat: Number(photo.latitude),
                lng: Number(photo.longitude),
              }
            : undefined,
        dimensions: {
          width: photo.width,
          height: photo.height,
        },
        fileSize: Number(photo.fileSize),
      },
    };

    return response;
  }
}

export class ExifDataDto {
  camera?: {
    make?: string;
    model?: string;
    lens?: string;
  };
  settings?: {
    aperture?: string;
    shutterSpeed?: string;
    iso?: number;
    focalLength?: string;
  };
  metadata?: {
    dateTaken?: Date;
    location?: {
      lat: number;
      lng: number;
    };
    dimensions: {
      width: number;
      height: number;
    };
    fileSize: number;
  };
}

export class PaginatedResponseDto<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };

  constructor(data: T[], total: number, page: number, limit: number) {
    this.data = data;
    this.meta = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
