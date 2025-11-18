import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as sharp from 'sharp';
import { Photo } from './entities/photo.entity';
import { PhotoQueryDto } from './dto/photo-query.dto';
import {
  PaginatedResponseDto,
  PhotoResponseDto,
} from './dto/photo-response.dto';
import { ExifService } from '../exif/exif.service';
import { StorageService } from '../storage/storage.service';

/**
 * Service for managing photo operations including upload, retrieval, and deletion.
 *
 * Orchestrates the photo management workflow by coordinating between EXIF parsing,
 * file storage, and database operations. Handles the complete lifecycle of photos
 * from upload to deletion.
 *
 * @remarks
 * The service performs the following operations:
 * - Photo upload with EXIF extraction and multiple size generation
 * - Paginated photo listing with sorting options
 * - Individual photo retrieval with full EXIF data
 * - Photo deletion with cleanup of all associated files
 * - Live Photo detection and video extraction
 *
 * @example
 * ```typescript
 * const photosService = new PhotosService(photoRepository, exifService, storageService);
 *
 * // Upload a photo
 * const photo = await photosService.create(uploadedFile);
 *
 * // Get paginated photos
 * const result = await photosService.findAll({ page: 1, limit: 20 });
 *
 * // Get photo details
 * const photoDetail = await photosService.findOne(photo.id);
 *
 * // Delete photo
 * await photosService.remove(photo.id);
 * ```
 */
@Injectable()
export class PhotosService {
  private readonly logger = new Logger(PhotosService.name);

  constructor(
    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,
    private readonly exifService: ExifService,
    private readonly storageService: StorageService,
  ) {}

  /**
   * Retrieves a paginated list of photos with optional sorting.
   *
   * Queries the database for photos with pagination support and returns them
   * in a standardized response format with metadata about the total count and pages.
   *
   * @param query - Query parameters including page, limit, sortBy, and order
   * @returns Promise resolving to paginated response with photo data and metadata
   *
   * @remarks
   * Default values:
   * - page: 1
   * - limit: 20 (max: 100)
   * - sortBy: 'createdAt'
   * - order: 'DESC'
   *
   * @example
   * ```typescript
   * const result = await photosService.findAll({
   *   page: 1,
   *   limit: 20,
   *   sortBy: 'dateTaken',
   *   order: 'DESC'
   * });
   *
   * console.log(`Total photos: ${result.meta.total}`);
   * console.log(`Photos on this page: ${result.data.length}`);
   * ```
   */
  async findAll(
    query: PhotoQueryDto,
  ): Promise<PaginatedResponseDto<PhotoResponseDto>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      order = 'DESC',
    } = query;

    // 计算偏移量
    const skip = (page - 1) * limit;

    // 构建查询
    const [photos, total] = await this.photoRepository.findAndCount({
      order: {
        [sortBy]: order,
      },
      skip,
      take: limit,
    });

    this.logger.log(
      `Found ${photos.length} photos (page ${page}, total ${total})`,
    );

    // 转换为响应DTO
    const photoResponses = photos.map((photo) => this.toResponseDto(photo));

    return new PaginatedResponseDto(photoResponses, total, page, limit);
  }

  /**
   * 根据ID查询单张图片
   * @param id 图片ID
   * @returns 图片详情
   * @throws NotFoundException 如果图片不存在
   */
  async findOne(id: string): Promise<PhotoResponseDto> {
    const photo = await this.photoRepository.findOne({
      where: { id },
    });

    if (!photo) {
      this.logger.warn(`Photo with ID ${id} not found`);
      throw new NotFoundException(`Photo with ID ${id} not found`);
    }

    this.logger.log(`Found photo: ${photo.title} (${photo.id})`);

    return this.toResponseDto(photo);
  }

  /**
   * 创建单张图片记录（处理上传）
   * @param file 上传的文件
   * @param title 图片标题（可选，默认使用文件名）
   * @param description 图片描述（可选）
   * @returns 创建的图片记录
   */
  async create(
    file: Express.Multer.File,
    title?: string,
    description?: string,
  ): Promise<PhotoResponseDto> {
    try {
      this.logger.log(`Processing photo upload: ${file.originalname}`);

      // 生成唯一文件名
      const timestamp = Date.now();
      const ext = file.originalname.split('.').pop();
      const baseFilename = `${timestamp}`;
      const filename = `${baseFilename}.${ext}`;

      // 1. 生成多种尺寸并上传（OSS或本地）
      const sizes = await this.storageService.generateAndUploadMultipleSizes(
        file.buffer,
        baseFilename,
      );

      const originalPath = sizes.original;

      // 2. 解析EXIF数据（从buffer，不需要文件路径）
      const exifData = await this.exifService.parseExifFromBuffer(file.buffer);

      // 3. 检测是否为实况图片（从buffer）
      const isLivePhoto = await this.exifService.isLivePhotoFromBuffer(
        file.buffer,
      );
      let liveVideoPath: string | null = null;

      if (isLivePhoto) {
        this.logger.log(`Detected Live Photo: ${filename}`);
        // Extract and upload live video
        const videoBuffer = await this.exifService.extractLiveVideoFromBuffer(
          file.buffer,
        );
        if (videoBuffer) {
          const videoFilename = `${baseFilename}.mov`;
          liveVideoPath = await this.storageService.saveOriginalFile(
            videoBuffer,
            videoFilename,
          );
        }
      }

      // 4. 获取图片尺寸信息（从buffer）
      const dimensions = await this.getImageDimensionsFromBuffer(file.buffer);
      const fileSize = file.buffer.length;

      // 6. 构建Photo实体
      // 解码文件名以正确处理中文字符
      let decodedFilename = file.originalname;
      try {
        decodedFilename = Buffer.from(file.originalname, 'latin1').toString(
          'utf8',
        );
      } catch {
        this.logger.warn(`Failed to decode filename: ${file.originalname}`);
      }

      const photo = this.photoRepository.create({
        title: title || decodedFilename,
        description: description || null,
        originalPath: originalPath.replace(/\\/g, '/'),
        thumbnailPath: sizes.thumbnail.replace(/\\/g, '/'),
        mediumPath: sizes.medium.replace(/\\/g, '/'),
        largePath: sizes.large.replace(/\\/g, '/'),
        isLivePhoto,
        liveVideoPath: liveVideoPath?.replace(/\\/g, '/') || null,
        // EXIF - 相机信息
        cameraMake: exifData.camera?.make || null,
        cameraModel: exifData.camera?.model || null,
        lensModel: exifData.camera?.lens || null,
        // EXIF - 拍摄参数
        aperture: exifData.settings?.aperture || null,
        shutterSpeed: exifData.settings?.shutterSpeed || null,
        iso: exifData.settings?.iso || null,
        focalLength: exifData.settings?.focalLength || null,
        // EXIF - 元数据
        dateTaken: exifData.metadata?.dateTaken || null,
        latitude: exifData.metadata?.location?.lat || null,
        longitude: exifData.metadata?.location?.lng || null,
        // 图片元数据
        width: dimensions.width,
        height: dimensions.height,
        fileSize: fileSize,
        mimeType: file.mimetype,
      });

      // 7. 保存到数据库
      const savedPhoto = await this.photoRepository.save(photo);

      this.logger.log(`Photo created successfully: ${savedPhoto.id}`);

      return this.toResponseDto(savedPhoto);
    } catch (error) {
      this.logger.error(
        `Failed to create photo: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * 批量创建图片记录
   * @param files 上传的文件数组
   * @returns 创建的图片记录数组
   */
  async createBatch(files: Express.Multer.File[]): Promise<PhotoResponseDto[]> {
    this.logger.log(`Processing batch upload: ${files.length} files`);

    const results: PhotoResponseDto[] = [];

    for (const file of files) {
      try {
        const photo = await this.create(file);
        results.push(photo);
      } catch (error) {
        this.logger.error(
          `Failed to process file ${file.originalname}: ${error.message}`,
        );
        // 继续处理其他文件，不中断整个批量上传
      }
    }

    this.logger.log(
      `Batch upload completed: ${results.length}/${files.length} successful`,
    );

    return results;
  }

  /**
   * 删除图片
   * @param id 图片ID
   * @throws NotFoundException 如果图片不存在
   */
  async remove(id: string): Promise<void> {
    // 1. 查找图片记录
    const photo = await this.photoRepository.findOne({
      where: { id },
    });

    if (!photo) {
      this.logger.warn(`Photo with ID ${id} not found`);
      throw new NotFoundException(`Photo with ID ${id} not found`);
    }

    try {
      // 2. 删除数据库记录
      await this.photoRepository.remove(photo);

      // 3. 删除所有相关文件（OSS或本地）
      await this.storageService.deleteAllFiles({
        original: photo.originalPath,
        thumbnail: photo.thumbnailPath,
        medium: photo.mediumPath,
        large: photo.largePath,
        liveVideo: photo.liveVideoPath,
      });

      this.logger.log(`Photo deleted successfully: ${id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete photo: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * 获取图片尺寸（从buffer）
   * @param buffer 图片buffer
   * @returns 图片尺寸
   */
  private async getImageDimensionsFromBuffer(
    buffer: Buffer,
  ): Promise<{ width: number; height: number }> {
    const metadata = await sharp(buffer).metadata();
    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
    };
  }

  /**
   * 转换Photo实体为响应DTO，使用正确的URL生成方式
   * @param photo Photo实体
   * @returns PhotoResponseDto
   */
  private toResponseDto(photo: Photo): PhotoResponseDto {
    const baseUrl = this.storageService.isUsingOSS() ? '' : '/uploads/';

    if (this.storageService.isUsingOSS()) {
      // 使用OSS公网URL
      return PhotoResponseDto.fromEntityWithOSS(photo, this.storageService);
    } else {
      // 使用本地相对路径
      return PhotoResponseDto.fromEntity(photo, baseUrl);
    }
  }
}
