import { Injectable, Logger } from '@nestjs/common';
import * as exifr from 'exifr';
import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * EXIF data structure containing camera information, shooting settings, and metadata
 */
export interface ExifData {
  /** Camera information including make, model, and lens */
  camera?: {
    /** Camera manufacturer (e.g., "FUJIFILM", "Canon") */
    make?: string;
    /** Camera model (e.g., "X-T5", "EOS R5") */
    model?: string;
    /** Lens model (e.g., "XF50mmF1.4 R LM WR") */
    lens?: string;
  };
  /** Shooting settings and parameters */
  settings?: {
    /** Aperture value (f-number) */
    aperture?: number;
    /** Shutter speed as a formatted string (e.g., "1/250") */
    shutterSpeed?: string;
    /** ISO sensitivity value */
    iso?: number;
    /** Focal length in millimeters */
    focalLength?: number;
  };
  /** Photo metadata including date, location, and dimensions */
  metadata?: {
    /** Date and time when the photo was taken */
    dateTaken?: Date;
    /** GPS coordinates where the photo was taken */
    location?: {
      /** Latitude */
      lat: number;
      /** Longitude */
      lng: number;
    };
    /** Image dimensions in pixels */
    dimensions?: {
      /** Image width */
      width: number;
      /** Image height */
      height: number;
    };
  };
}

/**
 * Service for extracting and processing EXIF metadata from image files.
 * Supports standard EXIF data extraction, Live Photo detection, and video extraction.
 *
 * @remarks
 * This service uses the exifr library for EXIF parsing and supports various image formats
 * including JPEG, PNG, HEIC, and HEIF. It can also detect and extract video components
 * from Apple Live Photos.
 *
 * @example
 * ```typescript
 * const exifService = new ExifService();
 * const exifData = await exifService.parseExif('/path/to/photo.jpg');
 * console.log(exifData.camera.make); // "FUJIFILM"
 *
 * const isLive = await exifService.isLivePhoto('/path/to/photo.heic');
 * if (isLive) {
 *   await exifService.extractLiveVideo('/path/to/photo.heic', '/path/to/output.mov');
 * }
 * ```
 */
@Injectable()
export class ExifService {
  private readonly logger = new Logger(ExifService.name);

  /**
   * Parses EXIF metadata from an image file.
   *
   * Extracts camera information (make, model, lens), shooting settings (aperture, shutter speed,
   * ISO, focal length), and metadata (date taken, GPS location, dimensions).
   *
   * @param filePath - Absolute path to the image file
   * @returns Promise resolving to parsed EXIF data, or empty object if parsing fails
   *
   * @example
   * ```typescript
   * const exifData = await exifService.parseExif('/uploads/photo.jpg');
   * if (exifData.camera) {
   *   console.log(`Camera: ${exifData.camera.make} ${exifData.camera.model}`);
   * }
   * if (exifData.settings) {
   *   console.log(`Settings: f/${exifData.settings.aperture}, ${exifData.settings.shutterSpeed}, ISO ${exifData.settings.iso}`);
   * }
   * ```
   */
  async parseExif(filePath: string): Promise<ExifData> {
    try {
      // Parse EXIF data using exifr
      const exifData = await exifr.parse(filePath, {
        pick: [
          // Camera information
          'Make',
          'Model',
          'LensModel',
          'LensMake',
          // Settings
          'FNumber',
          'ApertureValue',
          'ExposureTime',
          'ISO',
          'FocalLength',
          // Metadata
          'DateTimeOriginal',
          'CreateDate',
          'latitude',
          'longitude',
          'ImageWidth',
          'ImageHeight',
          'ExifImageWidth',
          'ExifImageHeight',
        ],
      });

      if (!exifData) {
        this.logger.warn(`No EXIF data found for file: ${filePath}`);
        return {};
      }

      // Extract camera information
      const camera: ExifData['camera'] = {};
      if (exifData.Make) camera.make = exifData.Make;
      if (exifData.Model) camera.model = exifData.Model;
      if (exifData.LensModel) camera.lens = exifData.LensModel;

      // Extract shooting settings
      const settings: ExifData['settings'] = {};

      // Aperture (f-number)
      if (exifData.FNumber !== undefined) {
        settings.aperture = exifData.FNumber;
      } else if (exifData.ApertureValue !== undefined) {
        settings.aperture = exifData.ApertureValue;
      }

      // Shutter speed
      if (exifData.ExposureTime !== undefined) {
        settings.shutterSpeed = this.formatShutterSpeed(exifData.ExposureTime);
      }

      // ISO
      if (exifData.ISO !== undefined) {
        settings.iso = exifData.ISO;
      }

      // Focal length
      if (exifData.FocalLength !== undefined) {
        settings.focalLength = exifData.FocalLength;
      }

      // Extract metadata
      const metadata: ExifData['metadata'] = {};

      // Date taken
      if (exifData.DateTimeOriginal) {
        metadata.dateTaken = new Date(exifData.DateTimeOriginal);
      } else if (exifData.CreateDate) {
        metadata.dateTaken = new Date(exifData.CreateDate);
      }

      // Location
      if (exifData.latitude !== undefined && exifData.longitude !== undefined) {
        metadata.location = {
          lat: exifData.latitude,
          lng: exifData.longitude,
        };
      }

      // Dimensions
      const width = exifData.ExifImageWidth || exifData.ImageWidth;
      const height = exifData.ExifImageHeight || exifData.ImageHeight;
      if (width && height) {
        metadata.dimensions = { width, height };
      }

      return {
        camera: Object.keys(camera).length > 0 ? camera : undefined,
        settings: Object.keys(settings).length > 0 ? settings : undefined,
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      };
    } catch (error) {
      this.logger.error(
        `Failed to parse EXIF data: ${error.message}`,
        error.stack,
      );
      return {};
    }
  }

  /**
   * Formats exposure time as a human-readable shutter speed string.
   *
   * Converts decimal exposure time values to fraction format for shutter speeds
   * faster than 1 second, or appends 's' for longer exposures.
   *
   * @param exposureTime - Exposure time in seconds (e.g., 0.004 for 1/250s)
   * @returns Formatted shutter speed string (e.g., "1/250" or "2s")
   *
   * @example
   * ```typescript
   * formatShutterSpeed(0.004);  // Returns "1/250"
   * formatShutterSpeed(0.0167); // Returns "1/60"
   * formatShutterSpeed(2);      // Returns "2s"
   * ```
   */
  private formatShutterSpeed(exposureTime: number): string {
    if (exposureTime >= 1) {
      return `${exposureTime}s`;
    }

    const denominator = Math.round(1 / exposureTime);
    return `1/${denominator}`;
  }

  /**
   * Detects whether an image file is an Apple Live Photo.
   *
   * Live Photos are special image files (typically HEIC or JPEG) that contain embedded
   * QuickTime MOV video data. This method checks for QuickTime signatures and Apple-specific
   * metadata to determine if a file is a Live Photo.
   *
   * @param filePath - Absolute path to the image file
   * @returns Promise resolving to true if the file is a Live Photo, false otherwise
   *
   * @remarks
   * Detection is performed by:
   * 1. Checking file extension (must be .heic, .heif, .jpg, or .jpeg)
   * 2. Searching for QuickTime signatures ('ftyp', 'moov', 'mdat') in file buffer
   * 3. Verifying presence of Apple Live Photo metadata (ContentIdentifier or MediaGroupUUID)
   *
   * @example
   * ```typescript
   * const isLive = await exifService.isLivePhoto('/uploads/photo.heic');
   * if (isLive) {
   *   console.log('This is a Live Photo with video component');
   * }
   * ```
   */
  async isLivePhoto(filePath: string): Promise<boolean> {
    try {
      // Check file extension first
      const ext = path.extname(filePath).toLowerCase();
      if (!['.heic', '.heif', '.jpg', '.jpeg'].includes(ext)) {
        return false;
      }

      // Read the file buffer
      const buffer = await fs.readFile(filePath);

      // Check for QuickTime MOV signature in the file
      // Live Photos contain embedded MOV data with specific markers
      // Look for 'ftyp' (file type box) and 'moov' (movie box) markers
      const bufferStr = buffer.toString('binary');

      // Check for QuickTime/MOV signatures
      const hasQuickTimeSignature =
        bufferStr.includes('ftypqt') || // QuickTime signature
        bufferStr.includes('moov') || // Movie atom
        bufferStr.includes('mdat'); // Media data atom

      if (!hasQuickTimeSignature) {
        return false;
      }

      // Parse EXIF to check for Apple-specific Live Photo metadata
      const exifData = await exifr.parse(filePath, {
        pick: ['ContentIdentifier', 'MediaGroupUUID'],
      });

      // Apple Live Photos have ContentIdentifier or MediaGroupUUID
      const hasLivePhotoMetadata =
        exifData?.ContentIdentifier !== undefined ||
        exifData?.MediaGroupUUID !== undefined;

      return hasLivePhotoMetadata;
    } catch (error) {
      this.logger.error(
        `Failed to check Live Photo: ${error.message}`,
        error.stack,
      );
      return false;
    }
  }

  /**
   * Extracts the video component from an Apple Live Photo.
   *
   * Live Photos contain embedded QuickTime MOV video data within the image file.
   * This method locates and extracts the video data to a separate MOV file.
   *
   * @param filePath - Absolute path to the Live Photo file
   * @param outputPath - Absolute path where the extracted video should be saved
   * @returns Promise resolving to the output path if successful, or null if extraction failed
   *
   * @remarks
   * The extraction process:
   * 1. Reads the entire Live Photo file into a buffer
   * 2. Searches for the QuickTime 'ftyp' signature marking the start of MOV data
   * 3. Extracts all data from that point to the end of the file
   * 4. Writes the extracted MOV data to the output file
   *
   * The output directory is created automatically if it doesn't exist.
   *
   * @example
   * ```typescript
   * const videoPath = await exifService.extractLiveVideo(
   *   '/uploads/originals/photo.heic',
   *   '/uploads/live-videos/photo.mov'
   * );
   * if (videoPath) {
   *   console.log(`Video extracted to: ${videoPath}`);
   * }
   * ```
   */
  async extractLiveVideo(
    filePath: string,
    outputPath: string,
  ): Promise<string | null> {
    try {
      // Read the file buffer
      const buffer = await fs.readFile(filePath);

      // Find the start of the MOV data
      // Look for the 'ftyp' box which marks the beginning of QuickTime data
      const ftypIndex = this.findMovieDataStart(buffer);

      if (ftypIndex === -1) {
        this.logger.warn(`No MOV data found in Live Photo: ${filePath}`);
        return null;
      }

      // Extract the MOV data from the buffer
      const movData = buffer.slice(ftypIndex);

      // Ensure output directory exists
      const outputDir = path.dirname(outputPath);
      await fs.mkdir(outputDir, { recursive: true });

      // Write the extracted MOV data to the output file
      await fs.writeFile(outputPath, movData);

      this.logger.log(
        `Successfully extracted Live Photo video to: ${outputPath}`,
      );
      return outputPath;
    } catch (error) {
      this.logger.error(
        `Failed to extract Live Photo video: ${error.message}`,
        error.stack,
      );
      return null;
    }
  }

  /**
   * Locates the start position of QuickTime MOV data within a file buffer.
   *
   * Searches for the 'ftyp' (file type box) signature which marks the beginning
   * of QuickTime movie data in a Live Photo file.
   *
   * @param buffer - File buffer to search
   * @returns Byte index of MOV data start (including size field), or -1 if not found
   *
   * @remarks
   * The method searches for the 4-byte 'ftyp' signature and returns the position
   * 4 bytes before it to include the QuickTime box size field.
   */
  private findMovieDataStart(buffer: Buffer): number {
    // Look for 'ftyp' signature which marks QuickTime file type box
    const ftypSignature = Buffer.from('ftyp');

    // Search for the signature in the buffer
    for (let i = 0; i < buffer.length - 4; i++) {
      if (
        buffer[i] === ftypSignature[0] &&
        buffer[i + 1] === ftypSignature[1] &&
        buffer[i + 2] === ftypSignature[2] &&
        buffer[i + 3] === ftypSignature[3]
      ) {
        // Found 'ftyp', go back 4 bytes to include the size field
        return Math.max(0, i - 4);
      }
    }

    return -1;
  }

  // ==================== Buffer-based methods for OSS compatibility ====================

  /**
   * Parses EXIF metadata from an image buffer (for OSS compatibility).
   *
   * @param buffer - Image file buffer
   * @returns Promise resolving to parsed EXIF data
   */
  async parseExifFromBuffer(buffer: Buffer): Promise<ExifData> {
    try {
      // Parse EXIF data using exifr from buffer
      const exifData = await exifr.parse(buffer, {
        pick: [
          // Camera information
          'Make',
          'Model',
          'LensModel',
          'LensMake',
          // Settings
          'FNumber',
          'ApertureValue',
          'ExposureTime',
          'ISO',
          'FocalLength',
          // Metadata
          'DateTimeOriginal',
          'CreateDate',
          'latitude',
          'longitude',
          'ImageWidth',
          'ImageHeight',
          'ExifImageWidth',
          'ExifImageHeight',
        ],
      });

      if (!exifData) {
        this.logger.warn('No EXIF data found in buffer');
        return {};
      }

      // Extract camera information
      const camera: ExifData['camera'] = {};
      if (exifData.Make) camera.make = exifData.Make;
      if (exifData.Model) camera.model = exifData.Model;
      if (exifData.LensModel) camera.lens = exifData.LensModel;

      // Extract shooting settings
      const settings: ExifData['settings'] = {};

      // Aperture (f-number)
      if (exifData.FNumber !== undefined) {
        settings.aperture = exifData.FNumber;
      } else if (exifData.ApertureValue !== undefined) {
        settings.aperture = exifData.ApertureValue;
      }

      // Shutter speed
      if (exifData.ExposureTime !== undefined) {
        settings.shutterSpeed = this.formatShutterSpeed(exifData.ExposureTime);
      }

      // ISO
      if (exifData.ISO !== undefined) {
        settings.iso = exifData.ISO;
      }

      // Focal length
      if (exifData.FocalLength !== undefined) {
        settings.focalLength = exifData.FocalLength;
      }

      // Extract metadata
      const metadata: ExifData['metadata'] = {};

      // Date taken
      if (exifData.DateTimeOriginal) {
        metadata.dateTaken = new Date(exifData.DateTimeOriginal);
      } else if (exifData.CreateDate) {
        metadata.dateTaken = new Date(exifData.CreateDate);
      }

      // Location
      if (exifData.latitude !== undefined && exifData.longitude !== undefined) {
        metadata.location = {
          lat: exifData.latitude,
          lng: exifData.longitude,
        };
      }

      // Dimensions
      const width = exifData.ExifImageWidth || exifData.ImageWidth;
      const height = exifData.ExifImageHeight || exifData.ImageHeight;
      if (width && height) {
        metadata.dimensions = { width, height };
      }

      return {
        camera: Object.keys(camera).length > 0 ? camera : undefined,
        settings: Object.keys(settings).length > 0 ? settings : undefined,
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      };
    } catch (error) {
      this.logger.error(
        `Failed to parse EXIF data from buffer: ${error.message}`,
        error.stack,
      );
      return {};
    }
  }

  /**
   * Detects whether an image buffer is an Apple Live Photo (for OSS compatibility).
   *
   * @param buffer - Image file buffer
   * @returns Promise resolving to true if the buffer is a Live Photo
   */
  async isLivePhotoFromBuffer(buffer: Buffer): Promise<boolean> {
    try {
      // Check for QuickTime MOV signature in the buffer
      const bufferStr = buffer.toString('binary');

      // Check for QuickTime/MOV signatures
      const hasQuickTimeSignature =
        bufferStr.includes('ftypqt') || // QuickTime signature
        bufferStr.includes('moov') || // Movie atom
        bufferStr.includes('mdat'); // Media data atom

      if (!hasQuickTimeSignature) {
        return false;
      }

      // Parse EXIF to check for Apple-specific Live Photo metadata
      const exifData = await exifr.parse(buffer, {
        pick: ['ContentIdentifier', 'MediaGroupUUID'],
      });

      // Apple Live Photos have ContentIdentifier or MediaGroupUUID
      const hasLivePhotoMetadata =
        exifData?.ContentIdentifier !== undefined ||
        exifData?.MediaGroupUUID !== undefined;

      return hasLivePhotoMetadata;
    } catch (error) {
      this.logger.error(
        `Failed to check Live Photo from buffer: ${error.message}`,
        error.stack,
      );
      return false;
    }
  }

  /**
   * Extracts the video component from an Apple Live Photo buffer (for OSS compatibility).
   *
   * @param buffer - Live Photo file buffer
   * @returns Promise resolving to the extracted video buffer, or null if extraction failed
   */
  async extractLiveVideoFromBuffer(buffer: Buffer): Promise<Buffer | null> {
    try {
      // Find the start of the MOV data
      const ftypIndex = this.findMovieDataStart(buffer);

      if (ftypIndex === -1) {
        this.logger.warn('No MOV data found in Live Photo buffer');
        return null;
      }

      // Extract the MOV data from the buffer
      const movData = buffer.slice(ftypIndex);

      this.logger.log('Successfully extracted Live Photo video from buffer');
      return movData;
    } catch (error) {
      this.logger.error(
        `Failed to extract Live Photo video from buffer: ${error.message}`,
        error.stack,
      );
      return null;
    }
  }
}
