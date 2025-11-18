import { Injectable, Logger } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join } from 'path';
import * as sharp from 'sharp';
import * as OSS from 'ali-oss';
import { storageConfig } from '../config/storage.config';
import { getOSSConfig, ossDirectories, imageSizes } from '../config/oss.config';

/**
 * Service for handling file storage operations and image processing.
 *
 * Manages file uploads, generates multiple image sizes using Sharp, and handles
 * file deletion. Automatically creates and maintains the required directory structure.
 *
 * @remarks
 * The service generates the following image sizes:
 * - Thumbnail: 400px width (for gallery view)
 * - Medium: 1200px width (for preview)
 * - Large: 2400px width (for detail view)
 * - Original: Preserved as uploaded
 *
 * All images maintain their original aspect ratio and are optimized for web delivery.
 *
 * @example
 * ```typescript
 * const storageService = new StorageService();
 *
 * // Save original file
 * const originalPath = await storageService.saveOriginal(fileBuffer, 'photo.jpg');
 *
 * // Generate all sizes
 * const sizes = await storageService.generateMultipleSizes(originalPath, 'photo.jpg');
 * console.log(sizes.thumbnail); // Path to thumbnail
 *
 * // Delete all files
 * await storageService.deleteFile(originalPath);
 * ```
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly uploadDir = storageConfig.uploadDir;
  private readonly directories = storageConfig.directories;
  private readonly sizes = storageConfig.sizes;
  private ossClient: OSS | null = null;
  private ossConfig: any = null;
  private useOSS: boolean = false;

  constructor() {
    this.initializeStorage();
  }

  /**
   * Initialize storage (OSS or local file system)
   */
  private async initializeStorage(): Promise<void> {
    try {
      // Try to initialize OSS
      this.ossConfig = getOSSConfig();
      this.ossClient = new OSS(this.ossConfig);
      this.useOSS = true;
      this.logger.log('OSS storage initialized successfully');
    } catch {
      // Fall back to local file system
      this.logger.warn(
        'OSS configuration not found or invalid, using local file system',
      );
      this.useOSS = false;
      this.ensureDirectoriesExist();
    }
  }

  /**
   * Ensures all required upload directories exist.
   *
   * Creates the directory structure for storing original images, thumbnails,
   * medium and large sizes, and live photo videos. Called automatically on
   * service initialization.
   *
   * @private
   * @throws Error if directory creation fails
   */
  private async ensureDirectoriesExist(): Promise<void> {
    try {
      const dirs = [
        join(this.uploadDir, this.directories.originals),
        join(this.uploadDir, this.directories.thumbnails),
        join(this.uploadDir, this.directories.medium),
        join(this.uploadDir, this.directories.large),
        join(this.uploadDir, this.directories.liveVideos),
      ];

      for (const dir of dirs) {
        await fs.mkdir(dir, { recursive: true });
      }

      this.logger.log('Upload directories initialized');
    } catch (error) {
      this.logger.error('Failed to create upload directories', error);
      throw error;
    }
  }

  /**
   * Saves an original image file to the uploads directory.
   *
   * Writes the uploaded file buffer to the originals directory with the specified filename.
   * The file is saved without any modifications or processing.
   *
   * @param file - File buffer containing the uploaded image data
   * @param filename - Desired filename (should include extension)
   * @returns Promise resolving to the absolute path of the saved file
   * @throws Error if file write operation fails
   *
   * @example
   * ```typescript
   * const fileBuffer = await readFile('/path/to/upload.jpg');
   * const savedPath = await storageService.saveOriginal(fileBuffer, 'photo-123.jpg');
   * console.log(`File saved to: ${savedPath}`);
   * ```
   */
  async saveOriginal(file: Buffer, filename: string): Promise<string> {
    try {
      const filePath = join(
        this.uploadDir,
        this.directories.originals,
        filename,
      );
      await fs.writeFile(filePath, file);
      this.logger.log(`Original file saved: ${filename}`);
      return filePath;
    } catch (error) {
      this.logger.error(`Failed to save original file: ${filename}`, error);
      throw error;
    }
  }

  /**
   * Generates a thumbnail image from an original image file.
   *
   * Creates a resized version of the image with a width of 400px (configurable),
   * maintaining the original aspect ratio. The thumbnail is optimized for web
   * delivery with JPEG quality of 85%.
   *
   * @param originalPath - Absolute path to the original image file
   * @param outputFilename - Desired filename for the thumbnail (should include extension)
   * @returns Promise resolving to the absolute path of the generated thumbnail
   * @throws Error if image processing or file write fails
   *
   * @remarks
   * Uses Sharp for high-performance image resizing. The output format is automatically
   * determined from the filename extension. Supports JPEG, PNG, and WebP formats.
   *
   * @example
   * ```typescript
   * const thumbnailPath = await storageService.generateThumbnail(
   *   '/uploads/originals/photo.jpg',
   *   'photo-thumb.jpg'
   * );
   * console.log(`Thumbnail created: ${thumbnailPath}`);
   * ```
   */
  async generateThumbnail(
    originalPath: string,
    outputFilename: string,
  ): Promise<string> {
    try {
      const outputPath = join(
        this.uploadDir,
        this.directories.thumbnails,
        outputFilename,
      );

      await sharp(originalPath)
        .resize(this.sizes.thumbnail.width, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 85 })
        .toFile(outputPath);

      this.logger.log(`Thumbnail generated: ${outputFilename}`);
      return outputPath;
    } catch (error) {
      this.logger.error(
        `Failed to generate thumbnail: ${outputFilename}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Generate multiple sizes for an image
   * @param originalPath - Path to original image
   * @param baseFilename - Base filename without extension
   * @returns Object containing paths to all generated sizes
   */
  async generateMultipleSizes(
    originalPath: string,
    baseFilename: string,
  ): Promise<{
    thumbnail: string;
    medium: string;
    large: string;
  }> {
    try {
      const thumbnailFilename = `${baseFilename}.jpg`;
      const mediumFilename = `${baseFilename}.jpg`;
      const largeFilename = `${baseFilename}.jpg`;

      // Generate thumbnail (400px)
      const thumbnailPath = join(
        this.uploadDir,
        this.directories.thumbnails,
        thumbnailFilename,
      );
      await sharp(originalPath)
        .resize(this.sizes.thumbnail.width, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 85 })
        .toFile(thumbnailPath);

      // Generate medium size (1200px)
      const mediumPath = join(
        this.uploadDir,
        this.directories.medium,
        mediumFilename,
      );
      await sharp(originalPath)
        .resize(this.sizes.medium.width, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 90 })
        .toFile(mediumPath);

      // Generate large size (2400px)
      const largePath = join(
        this.uploadDir,
        this.directories.large,
        largeFilename,
      );
      await sharp(originalPath)
        .resize(this.sizes.large.width, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 92 })
        .toFile(largePath);

      this.logger.log(`Multiple sizes generated for: ${baseFilename}`);

      return {
        thumbnail: thumbnailPath,
        medium: mediumPath,
        large: largePath,
      };
    } catch (error) {
      this.logger.error(
        `Failed to generate multiple sizes: ${baseFilename}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Delete a file from storage
   * @param filePath - Path to file to delete
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
      this.logger.log(`File deleted: ${filePath}`);
    } catch (error) {
      if (error.code === 'ENOENT') {
        this.logger.warn(`File not found: ${filePath}`);
      } else {
        this.logger.error(`Failed to delete file: ${filePath}`, error);
        throw error;
      }
    }
  }

  /**
   * Delete all related files for a photo
   * @param baseFilename - Base filename without extension
   * @param originalPath - Path to original file
   */
  async deleteAllSizes(
    baseFilename: string,
    originalPath?: string,
  ): Promise<void> {
    const filesToDelete = [
      originalPath,
      join(this.uploadDir, this.directories.thumbnails, `${baseFilename}.jpg`),
      join(this.uploadDir, this.directories.medium, `${baseFilename}.jpg`),
      join(this.uploadDir, this.directories.large, `${baseFilename}.jpg`),
    ].filter(Boolean);

    await Promise.allSettled(
      filesToDelete.map((path) => this.deleteFile(path)),
    );

    this.logger.log(`All sizes deleted for: ${baseFilename}`);
  }

  /**
   * Get file stats
   * @param filePath - Path to file
   * @returns File stats
   */
  async getFileStats(filePath: string): Promise<{
    size: number;
    mimeType: string;
  }> {
    try {
      const stats = await fs.stat(filePath);
      const metadata = await sharp(filePath).metadata();

      return {
        size: stats.size,
        mimeType: `image/${metadata.format}`,
      };
    } catch (error) {
      this.logger.error(`Failed to get file stats: ${filePath}`, error);
      throw error;
    }
  }

  // ==================== OSS Methods ====================

  /**
   * Upload a file to OSS
   * @param buffer - File buffer
   * @param ossPath - OSS path (e.g., 'originals/photo.jpg')
   * @returns OSS file URL
   */
  private async uploadToOSS(buffer: Buffer, ossPath: string): Promise<string> {
    if (!this.ossClient) {
      throw new Error('OSS client not initialized');
    }

    try {
      const result = await this.ossClient.put(ossPath, buffer);
      this.logger.log(`File uploaded to OSS: ${ossPath}`);
      return result.url;
    } catch (error) {
      this.logger.error(`Failed to upload to OSS: ${ossPath}`, error);
      throw error;
    }
  }

  /**
   * Delete a file from OSS
   * @param ossPath - OSS path
   */
  private async deleteFromOSS(ossPath: string): Promise<void> {
    if (!this.ossClient) {
      throw new Error('OSS client not initialized');
    }

    try {
      await this.ossClient.delete(ossPath);
      this.logger.log(`File deleted from OSS: ${ossPath}`);
    } catch (error) {
      this.logger.error(`Failed to delete from OSS: ${ossPath}`, error);
      throw error;
    }
  }

  /**
   * Get public URL for an OSS file
   * @param ossPath - OSS path
   * @returns Public URL
   */
  getOSSPublicUrl(ossPath: string): string {
    if (!this.ossClient || !this.ossConfig) {
      throw new Error('OSS client not initialized');
    }

    const bucket = this.ossConfig.bucket;
    const region = this.ossConfig.region;
    return `https://${bucket}.${region}.aliyuncs.com/${ossPath}`;
  }

  /**
   * Save original file (OSS or local)
   * @param file - File buffer
   * @param filename - Filename
   * @returns File path or OSS path
   */
  async saveOriginalFile(file: Buffer, filename: string): Promise<string> {
    if (this.useOSS) {
      const ossPath = `${ossDirectories.originals}/${filename}`;
      await this.uploadToOSS(file, ossPath);
      return ossPath;
    } else {
      return await this.saveOriginal(file, filename);
    }
  }

  /**
   * Generate and upload multiple sizes to OSS or save locally
   * @param originalBuffer - Original file buffer
   * @param baseFilename - Base filename without extension
   * @returns Object containing paths/URLs to all generated sizes
   */
  async generateAndUploadMultipleSizes(
    originalBuffer: Buffer,
    baseFilename: string,
  ): Promise<{
    original: string;
    thumbnail: string;
    medium: string;
    large: string;
  }> {
    try {
      const filename = `${baseFilename}.jpg`;

      // Generate thumbnail
      const thumbnailBuffer = await sharp(originalBuffer)
        .resize(imageSizes.thumbnail.width, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 85 })
        .toBuffer();

      // Generate medium size
      const mediumBuffer = await sharp(originalBuffer)
        .resize(imageSizes.medium.width, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 90 })
        .toBuffer();

      // Generate large size
      const largeBuffer = await sharp(originalBuffer)
        .resize(imageSizes.large.width, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 92 })
        .toBuffer();

      if (this.useOSS) {
        // Upload to OSS
        const originalPath = `${ossDirectories.originals}/${filename}`;
        const thumbnailPath = `${ossDirectories.thumbnails}/${filename}`;
        const mediumPath = `${ossDirectories.medium}/${filename}`;
        const largePath = `${ossDirectories.large}/${filename}`;

        await Promise.all([
          this.uploadToOSS(originalBuffer, originalPath),
          this.uploadToOSS(thumbnailBuffer, thumbnailPath),
          this.uploadToOSS(mediumBuffer, mediumPath),
          this.uploadToOSS(largeBuffer, largePath),
        ]);

        this.logger.log(`Multiple sizes uploaded to OSS for: ${baseFilename}`);

        return {
          original: originalPath,
          thumbnail: thumbnailPath,
          medium: mediumPath,
          large: largePath,
        };
      } else {
        // Save locally
        const originalPath = join(
          this.uploadDir,
          this.directories.originals,
          filename,
        );
        const thumbnailPath = join(
          this.uploadDir,
          this.directories.thumbnails,
          filename,
        );
        const mediumPath = join(
          this.uploadDir,
          this.directories.medium,
          filename,
        );
        const largePath = join(
          this.uploadDir,
          this.directories.large,
          filename,
        );

        await Promise.all([
          fs.writeFile(originalPath, originalBuffer),
          fs.writeFile(thumbnailPath, thumbnailBuffer),
          fs.writeFile(mediumPath, mediumBuffer),
          fs.writeFile(largePath, largeBuffer),
        ]);

        this.logger.log(`Multiple sizes saved locally for: ${baseFilename}`);

        return {
          original: originalPath,
          thumbnail: thumbnailPath,
          medium: mediumPath,
          large: largePath,
        };
      }
    } catch (error) {
      this.logger.error(
        `Failed to generate and upload multiple sizes: ${baseFilename}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Delete all sizes (OSS or local)
   * @param paths - Object containing all file paths
   */
  async deleteAllFiles(paths: {
    original?: string;
    thumbnail?: string;
    medium?: string;
    large?: string;
    liveVideo?: string;
  }): Promise<void> {
    const filesToDelete = Object.values(paths).filter(Boolean);

    if (this.useOSS) {
      await Promise.allSettled(
        filesToDelete.map((path) => this.deleteFromOSS(path)),
      );
      this.logger.log('All files deleted from OSS');
    } else {
      await Promise.allSettled(
        filesToDelete.map((path) => this.deleteFile(path)),
      );
      this.logger.log('All files deleted locally');
    }
  }

  /**
   * Get public URL for a file (OSS or local)
   * @param path - File path or OSS path
   * @returns Public URL
   */
  getPublicUrl(path: string): string {
    if (this.useOSS) {
      return this.getOSSPublicUrl(path);
    } else {
      // For local files, return relative path
      return path.replace(this.uploadDir, '/uploads');
    }
  }

  /**
   * Check if using OSS storage
   * @returns true if using OSS, false if using local storage
   */
  isUsingOSS(): boolean {
    return this.useOSS;
  }
}
