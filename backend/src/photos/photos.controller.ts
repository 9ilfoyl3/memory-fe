import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { PhotosService } from './photos.service';
import { PhotoQueryDto } from './dto/photo-query.dto';
import {
  PhotoResponseDto,
  PaginatedResponseDto,
} from './dto/photo-response.dto';

@Controller('photos')
export class PhotosController {
  private readonly logger = new Logger(PhotosController.name);

  constructor(private readonly photosService: PhotosService) {}

  /**
   * 获取图片列表（分页）
   * GET /api/photos?page=1&limit=20&sortBy=createdAt&order=DESC
   */
  @Get()
  async findAll(
    @Query() query: PhotoQueryDto,
  ): Promise<PaginatedResponseDto<PhotoResponseDto>> {
    this.logger.log(
      `GET /api/photos - page: ${query.page}, limit: ${query.limit}`,
    );
    return this.photosService.findAll(query);
  }

  /**
   * 获取单张图片详情
   * GET /api/photos/:id
   */
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<PhotoResponseDto> {
    this.logger.log(`GET /api/photos/${id}`);
    return this.photosService.findOne(id);
  }

  /**
   * 上传单张图片
   * POST /api/photos/upload
   * Content-Type: multipart/form-data
   * Body: file (binary), title (optional), description (optional)
   */
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('title') title?: string,
    @Body('description') description?: string,
  ): Promise<PhotoResponseDto> {
    this.logger.log(`POST /api/photos/upload - ${file?.originalname}`);

    if (!file) {
      throw new Error('No file uploaded');
    }

    return this.photosService.create(file, title, description);
  }

  /**
   * 批量上传图片
   * POST /api/photos/upload/batch
   * Content-Type: multipart/form-data
   * Body: files[] (multiple files)
   */
  @Post('upload/batch')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('files', 20)) // 最多20个文件
  async uploadBatch(
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<PhotoResponseDto[]> {
    this.logger.log(`POST /api/photos/upload/batch - ${files?.length} files`);

    if (!files || files.length === 0) {
      throw new Error('No files uploaded');
    }

    return this.photosService.createBatch(files);
  }

  /**
   * 删除图片
   * DELETE /api/photos/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`DELETE /api/photos/${id}`);
    return this.photosService.remove(id);
  }
}
