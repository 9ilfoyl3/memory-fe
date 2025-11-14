import { Injectable, Logger } from '@nestjs/common';
import * as exifr from 'exifr';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface ExifData {
  camera?: {
    make?: string;
    model?: string;
    lens?: string;
  };
  settings?: {
    aperture?: number;
    shutterSpeed?: string;
    iso?: number;
    focalLength?: number;
  };
  metadata?: {
    dateTaken?: Date;
    location?: {
      lat: number;
      lng: number;
    };
    dimensions?: {
      width: number;
      height: number;
    };
  };
}

@Injectable()
export class ExifService {
  private readonly logger = new Logger(ExifService.name);

  /**
   * Parse EXIF data from an image file
   * @param filePath Path to the image file
   * @returns Parsed EXIF data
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
   * Format shutter speed as a fraction string
   * @param exposureTime Exposure time in seconds
   * @returns Formatted shutter speed (e.g., "1/250")
   */
  private formatShutterSpeed(exposureTime: number): string {
    if (exposureTime >= 1) {
      return `${exposureTime}s`;
    }

    const denominator = Math.round(1 / exposureTime);
    return `1/${denominator}`;
  }

  /**
   * Check if a file is a Live Photo
   * Live Photos are typically HEIC/JPG files that contain embedded MOV data
   * @param filePath Path to the image file
   * @returns True if the file is a Live Photo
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
   * Extract the video component from a Live Photo
   * @param filePath Path to the Live Photo file
   * @param outputPath Path where the extracted video should be saved
   * @returns Path to the extracted video file, or null if extraction failed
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
   * Find the start position of MOV data in a buffer
   * @param buffer File buffer
   * @returns Index of MOV data start, or -1 if not found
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
}
