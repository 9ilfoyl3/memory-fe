import { Test, TestingModule } from '@nestjs/testing';
import { PhotosController } from './photos.controller';
import { PhotosService } from './photos.service';
import { PhotoQueryDto } from './dto/photo-query.dto';
import {
  PhotoResponseDto,
  PaginatedResponseDto,
} from './dto/photo-response.dto';

describe('PhotosController', () => {
  let controller: PhotosController;
  let service: PhotosService;

  const mockPhotosService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    createBatch: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PhotosController],
      providers: [
        {
          provide: PhotosService,
          useValue: mockPhotosService,
        },
      ],
    }).compile();

    controller = module.get<PhotosController>(PhotosController);
    service = module.get<PhotosService>(PhotosService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated photos', async () => {
      const mockResponse: PaginatedResponseDto<PhotoResponseDto> = {
        data: [
          {
            id: '1',
            title: 'Photo 1',
            thumbnailUrl: '/uploads/thumbnails/1.jpg',
            mediumUrl: '/uploads/medium/1.jpg',
            width: 4000,
            height: 3000,
            isLivePhoto: false,
            dateTaken: new Date('2025-10-15'),
            createdAt: new Date(),
          } as PhotoResponseDto,
        ],
        meta: {
          total: 1,
          page: 1,
          limit: 20,
          totalPages: 1,
        },
      };

      mockPhotosService.findAll.mockResolvedValue(mockResponse);

      const query: PhotoQueryDto = { page: 1, limit: 20 };
      const result = await controller.findAll(query);

      expect(result).toEqual(mockResponse);
      expect(mockPhotosService.findAll).toHaveBeenCalledWith(query);
    });

    it('should handle custom query parameters', async () => {
      const mockResponse: PaginatedResponseDto<PhotoResponseDto> = {
        data: [],
        meta: {
          total: 0,
          page: 2,
          limit: 10,
          totalPages: 0,
        },
      };

      mockPhotosService.findAll.mockResolvedValue(mockResponse);

      const query: PhotoQueryDto = {
        page: 2,
        limit: 10,
        sortBy: 'dateTaken',
        order: 'ASC',
      };

      const result = await controller.findAll(query);

      expect(result).toEqual(mockResponse);
      expect(mockPhotosService.findAll).toHaveBeenCalledWith(query);
    });
  });

  describe('findOne', () => {
    it('should return a single photo', async () => {
      const mockPhoto: PhotoResponseDto = {
        id: '1',
        title: 'Test Photo',
        description: 'A test photo',
        originalUrl: '/uploads/originals/1.jpg',
        largeUrl: '/uploads/large/1.jpg',
        mediumUrl: '/uploads/medium/1.jpg',
        thumbnailUrl: '/uploads/thumbnails/1.jpg',
        isLivePhoto: false,
        liveVideoUrl: null,
        exif: {
          camera: {
            make: 'Canon',
            model: 'EOS R5',
          },
          settings: {
            aperture: 'f/2.8',
            iso: 400,
          },
        },
        width: 4000,
        height: 3000,
        fileSize: 1024000,
        mimeType: 'image/jpeg',
        dateTaken: new Date('2025-10-15'),
        createdAt: new Date(),
      } as PhotoResponseDto;

      mockPhotosService.findOne.mockResolvedValue(mockPhoto);

      const result = await controller.findOne('1');

      expect(result).toEqual(mockPhoto);
      expect(mockPhotosService.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('upload', () => {
    it('should upload a single photo', async () => {
      const mockFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'test.jpg',
        encoding: '7bit',
        mimetype: 'image/jpeg',
        buffer: Buffer.from('test'),
        size: 1024,
      } as Express.Multer.File;

      const mockResponse: PhotoResponseDto = {
        id: '1',
        title: 'Test Photo',
        thumbnailUrl: '/uploads/thumbnails/1.jpg',
        mediumUrl: '/uploads/medium/1.jpg',
        width: 4000,
        height: 3000,
        isLivePhoto: false,
        createdAt: new Date(),
      } as PhotoResponseDto;

      mockPhotosService.create.mockResolvedValue(mockResponse);

      const result = await controller.upload(
        mockFile,
        'Test Photo',
        'Description',
      );

      expect(result).toEqual(mockResponse);
      expect(mockPhotosService.create).toHaveBeenCalledWith(
        mockFile,
        'Test Photo',
        'Description',
      );
    });

    it('should throw error when no file uploaded', async () => {
      await expect(controller.upload(undefined, 'Title')).rejects.toThrow(
        'No file uploaded',
      );
    });

    it('should upload without title and description', async () => {
      const mockFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'test.jpg',
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      const mockResponse: PhotoResponseDto = {
        id: '1',
        title: 'test.jpg',
        thumbnailUrl: '/uploads/thumbnails/1.jpg',
      } as PhotoResponseDto;

      mockPhotosService.create.mockResolvedValue(mockResponse);

      const result = await controller.upload(mockFile);

      expect(result).toEqual(mockResponse);
      expect(mockPhotosService.create).toHaveBeenCalledWith(
        mockFile,
        undefined,
        undefined,
      );
    });
  });

  describe('uploadBatch', () => {
    it('should upload multiple photos', async () => {
      const mockFiles: Express.Multer.File[] = [
        {
          fieldname: 'files',
          originalname: 'photo1.jpg',
          buffer: Buffer.from('test1'),
        } as Express.Multer.File,
        {
          fieldname: 'files',
          originalname: 'photo2.jpg',
          buffer: Buffer.from('test2'),
        } as Express.Multer.File,
      ];

      const mockResponse: PhotoResponseDto[] = [
        {
          id: '1',
          title: 'photo1.jpg',
          thumbnailUrl: '/uploads/thumbnails/1.jpg',
        } as PhotoResponseDto,
        {
          id: '2',
          title: 'photo2.jpg',
          thumbnailUrl: '/uploads/thumbnails/2.jpg',
        } as PhotoResponseDto,
      ];

      mockPhotosService.createBatch.mockResolvedValue(mockResponse);

      const result = await controller.uploadBatch(mockFiles);

      expect(result).toEqual(mockResponse);
      expect(result).toHaveLength(2);
      expect(mockPhotosService.createBatch).toHaveBeenCalledWith(mockFiles);
    });

    it('should throw error when no files uploaded', async () => {
      await expect(controller.uploadBatch([])).rejects.toThrow(
        'No files uploaded',
      );
    });

    it('should throw error when files is undefined', async () => {
      await expect(controller.uploadBatch(undefined)).rejects.toThrow(
        'No files uploaded',
      );
    });
  });

  describe('remove', () => {
    it('should delete a photo', async () => {
      mockPhotosService.remove.mockResolvedValue(undefined);

      await controller.remove('1');

      expect(mockPhotosService.remove).toHaveBeenCalledWith('1');
    });

    it('should handle deletion of non-existent photo', async () => {
      mockPhotosService.remove.mockRejectedValue(
        new Error('Photo with ID 999 not found'),
      );

      await expect(controller.remove('999')).rejects.toThrow(
        'Photo with ID 999 not found',
      );
    });
  });
});
