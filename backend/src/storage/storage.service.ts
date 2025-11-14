import { Injectable, Logger } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join } from 'path';
import * as sharp from 'sharp';
import { storageConfig } from '../config/storage.config';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly uploadDir = storageConfig.uploadDir;
  private readonly directories = storageConfig.directories;
  private readonly sizes = storageConfig.sizes;

  constructor() {
    this.ensureDirectoriesExist();
  }

  /**
   * Ensure all required upload directories exist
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
   * Save original image file
   * @param file - Uploaded file buffer
   * @param filename - Desired filename
   * @returns Path to saved file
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
   * Generate thumbnail for an image
   * @param originalPath - Path to original image
   * @param outputFilename - Output filename
   * @returns Path to generated thumbnail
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
}
