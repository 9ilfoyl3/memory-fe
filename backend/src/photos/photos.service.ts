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
   * 查询图片列表（分页）
   * @param query 查询参数（分页、排序）
   * @returns 分页响应数据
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
    const photoResponses = photos.map((photo) =>
      PhotoResponseDto.fromEntity(photo, '/uploads/'),
    );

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

    return PhotoResponseDto.fromEntity(photo, '/uploads/');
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

      // 1. 保存原图
      const originalPath = await this.storageService.saveOriginal(
        file.buffer,
        filename,
      );

      // 2. 生成多种尺寸
      const sizes = await this.storageService.generateMultipleSizes(
        originalPath,
        baseFilename,
      );

      // 3. 解析EXIF数据
      const exifData = await this.exifService.parseExif(originalPath);

      // 4. 检测是否为实况图片
      const isLivePhoto = await this.exifService.isLivePhoto(originalPath);
      let liveVideoPath: string | null = null;

      if (isLivePhoto) {
        this.logger.log(`Detected Live Photo: ${filename}`);
        const videoOutputPath = `uploads/live-videos/${baseFilename}.mov`;
        liveVideoPath = await this.exifService.extractLiveVideo(
          originalPath,
          videoOutputPath,
        );
      }

      // 5. 获取图片尺寸信息
      const metadata = await this.storageService.getFileStats(originalPath);
      const dimensions =
        exifData.metadata?.dimensions ||
        (await this.getImageDimensions(originalPath));

      // 6. 构建Photo实体
      const photo = this.photoRepository.create({
        title: title || file.originalname,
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
        fileSize: metadata.size,
        mimeType: metadata.mimeType,
      });

      // 7. 保存到数据库
      const savedPhoto = await this.photoRepository.save(photo);

      this.logger.log(`Photo created successfully: ${savedPhoto.id}`);

      return PhotoResponseDto.fromEntity(savedPhoto, '/uploads/');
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

      // 3. 删除所有相关文件
      const baseFilename = photo.originalPath.split('/').pop()?.split('.')[0];

      if (baseFilename) {
        await this.storageService.deleteAllSizes(
          baseFilename,
          photo.originalPath,
        );
      }

      // 4. 删除实况视频（如果存在）
      if (photo.liveVideoPath) {
        await this.storageService.deleteFile(photo.liveVideoPath);
      }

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
   * 获取图片尺寸（使用sharp作为备用方案）
   * @param filePath 图片文件路径
   * @returns 图片尺寸
   */
  private async getImageDimensions(
    filePath: string,
  ): Promise<{ width: number; height: number }> {
    const metadata = await sharp(filePath).metadata();
    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
    };
  }
}
