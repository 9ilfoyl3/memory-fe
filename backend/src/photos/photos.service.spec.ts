import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PhotosService } from './photos.service';
import { Photo } from './entities/photo.entity';
import { ExifService } from '../exif/exif.service';
import { StorageService } from '../storage/storage.service';
import { PhotoQueryDto } from './dto/photo-query.dto';
import * as sharp from 'sharp';

jest.mock('sharp');

describe('PhotosService', () => {
  let service: PhotosService;
  let photoRepository: Repository<Photo>;
  let exifService: ExifService;
  let storageService: StorageService;

  const mockPhotoRepository = {
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const mockExifService = {
    parseExif: jest.fn(),
    isLivePhoto: jest.fn(),
    extractLiveVideo: jest.fn(),
  };

  const mockStorageService = {
    saveOriginal: jest.fn(),
    generateMultipleSizes: jest.fn(),
    deleteAllSizes: jest.fn(),
    deleteFile: jest.fn(),
    getFileStats: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PhotosService,
        {
          provide: getRepositoryToken(Photo),
          useValue: mockPhotoRepository,
        },
        {
          provide: ExifService,
          useValue: mockExifService,
        },
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
      ],
    }).compile();

    service = module.get<PhotosService>(PhotosService);
    photoRepository = module.get<Repository<Photo>>(getRepositoryToken(Photo));
    exifService = module.get<ExifService>(ExifService);
    storageService = module.get<StorageService>(StorageService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated photos', async () => {
      const mockPhotos = [
        {
          id: '1',
          title: 'Photo 1',
          thumbnailPath: 'uploads/thumbnails/1.jpg',
          width: 4000,
          height: 3000,
        },
        {
          id: '2',
          title: 'Photo 2',
          thumbnailPath: 'uploads/thumbnails/2.jpg',
          width: 3000,
          height: 2000,
        },
      ];

      mockPhotoRepository.findAndCount.mockResolvedValue([mockPhotos, 2]);

      const query: PhotoQueryDto = { page: 1, limit: 20 };
      const result = await service.findAll(query);

      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
      expect(result.meta.page).toBe(1);
      expect(mockPhotoRepository.findAndCount).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });

    it('should handle custom sorting and pagination', async () => {
      mockPhotoRepository.findAndCount.mockResolvedValue([[], 0]);

      const query: PhotoQueryDto = {
        page: 2,
        limit: 10,
        sortBy: 'dateTaken',
        order: 'ASC',
      };

      await service.findAll(query);

      expect(mockPhotoRepository.findAndCount).toHaveBeenCalledWith({
        order: { dateTaken: 'ASC' },
        skip: 10,
        take: 10,
      });
    });
  });

  describe('findOne', () => {
    it('should return a photo by id', async () => {
      const mockPhoto = {
        id: '1',
        title: 'Test Photo',
        thumbnailPath: 'uploads/thumbnails/1.jpg',
      };

      mockPhotoRepository.findOne.mockResolvedValue(mockPhoto);

      const result = await service.findOne('1');

      expect(result).toBeDefined();
      expect(mockPhotoRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw NotFoundException when photo not found', async () => {
      mockPhotoRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a photo successfully', async () => {
      const mockFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'test.jpg',
        encoding: '7bit',
        mimetype: 'image/jpeg',
        buffer: Buffer.from('test'),
        size: 1024,
      } as Express.Multer.File;

      const mockExifData = {
        camera: { make: 'Canon', model: 'EOS R5' },
        settings: { aperture: 2.8, iso: 400 },
        metadata: {
          dateTaken: new Date('2025-10-15'),
          dimensions: { width: 4000, height: 3000 },
        },
      };

      mockStorageService.saveOriginal.mockResolvedValue(
        'uploads/originals/123.jpg',
      );
      mockStorageService.generateMultipleSizes.mockResolvedValue({
        thumbnail: 'uploads/thumbnails/123.jpg',
        medium: 'uploads/medium/123.jpg',
        large: 'uploads/large/123.jpg',
      });
      mockExifService.parseExif.mockResolvedValue(mockExifData);
      mockExifService.isLivePhoto.mockResolvedValue(false);
      mockStorageService.getFileStats.mockResolvedValue({
        size: 1024,
        mimeType: 'image/jpeg',
      });

      // Mock sharp for getImageDimensions fallback
      const mockSharpInstance = {
        metadata: jest.fn().mockResolvedValue({
          width: 4000,
          height: 3000,
        }),
      };
      (sharp as any).mockReturnValue(mockSharpInstance);

      const mockCreatedPhoto = {
        id: '1',
        title: 'test.jpg',
        originalPath: 'uploads/originals/123.jpg',
      };

      mockPhotoRepository.create.mockReturnValue(mockCreatedPhoto);
      mockPhotoRepository.save.mockResolvedValue(mockCreatedPhoto);

      const result = await service.create(mockFile, 'Test Photo');

      expect(result).toBeDefined();
      expect(mockStorageService.saveOriginal).toHaveBeenCalled();
      expect(mockStorageService.generateMultipleSizes).toHaveBeenCalled();
      expect(mockExifService.parseExif).toHaveBeenCalled();
      expect(mockPhotoRepository.save).toHaveBeenCalled();
    });

    it('should handle Live Photo creation', async () => {
      const mockFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'live.heic',
        encoding: '7bit',
        mimetype: 'image/heic',
        buffer: Buffer.from('test'),
        size: 2048,
      } as Express.Multer.File;

      mockStorageService.saveOriginal.mockResolvedValue(
        'uploads/originals/456.heic',
      );
      mockStorageService.generateMultipleSizes.mockResolvedValue({
        thumbnail: 'uploads/thumbnails/456.jpg',
        medium: 'uploads/medium/456.jpg',
        large: 'uploads/large/456.jpg',
      });
      mockExifService.parseExif.mockResolvedValue({});
      mockExifService.isLivePhoto.mockResolvedValue(true);
      mockExifService.extractLiveVideo.mockResolvedValue(
        'uploads/live-videos/456.mov',
      );
      mockStorageService.getFileStats.mockResolvedValue({
        size: 2048,
        mimeType: 'image/heic',
      });

      // Mock sharp for getImageDimensions fallback
      const mockSharpInstance = {
        metadata: jest.fn().mockResolvedValue({
          width: 3000,
          height: 2000,
        }),
      };
      (sharp as any).mockReturnValue(mockSharpInstance);

      const mockCreatedPhoto = {
        id: '2',
        title: 'live.heic',
        isLivePhoto: true,
        liveVideoPath: 'uploads/live-videos/456.mov',
      };

      mockPhotoRepository.create.mockReturnValue(mockCreatedPhoto);
      mockPhotoRepository.save.mockResolvedValue(mockCreatedPhoto);

      const result = await service.create(mockFile);

      expect(mockExifService.isLivePhoto).toHaveBeenCalled();
      expect(mockExifService.extractLiveVideo).toHaveBeenCalled();
    });
  });

  describe('createBatch', () => {
    it('should create multiple photos', async () => {
      const mockFiles: Express.Multer.File[] = [
        {
          fieldname: 'files',
          originalname: 'photo1.jpg',
          encoding: '7bit',
          mimetype: 'image/jpeg',
          buffer: Buffer.from('test1'),
          size: 1024,
        } as Express.Multer.File,
        {
          fieldname: 'files',
          originalname: 'photo2.jpg',
          encoding: '7bit',
          mimetype: 'image/jpeg',
          buffer: Buffer.from('test2'),
          size: 2048,
        } as Express.Multer.File,
      ];

      mockStorageService.saveOriginal.mockResolvedValue(
        'uploads/originals/test.jpg',
      );
      mockStorageService.generateMultipleSizes.mockResolvedValue({
        thumbnail: 'uploads/thumbnails/test.jpg',
        medium: 'uploads/medium/test.jpg',
        large: 'uploads/large/test.jpg',
      });
      mockExifService.parseExif.mockResolvedValue({});
      mockExifService.isLivePhoto.mockResolvedValue(false);
      mockStorageService.getFileStats.mockResolvedValue({
        size: 1024,
        mimeType: 'image/jpeg',
      });

      // Mock sharp for getImageDimensions fallback
      const mockSharpInstance = {
        metadata: jest.fn().mockResolvedValue({
          width: 4000,
          height: 3000,
        }),
      };
      (sharp as any).mockReturnValue(mockSharpInstance);

      mockPhotoRepository.create.mockReturnValue({ id: '1' });
      mockPhotoRepository.save.mockResolvedValue({ id: '1' });

      const result = await service.createBatch(mockFiles);

      expect(result).toHaveLength(2);
    });

    it('should continue processing on individual file errors', async () => {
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

      mockStorageService.saveOriginal
        .mockRejectedValueOnce(new Error('Save error'))
        .mockResolvedValueOnce('uploads/originals/test.jpg');

      mockStorageService.generateMultipleSizes.mockResolvedValue({
        thumbnail: 'uploads/thumbnails/test.jpg',
        medium: 'uploads/medium/test.jpg',
        large: 'uploads/large/test.jpg',
      });
      mockExifService.parseExif.mockResolvedValue({});
      mockExifService.isLivePhoto.mockResolvedValue(false);
      mockStorageService.getFileStats.mockResolvedValue({
        size: 1024,
        mimeType: 'image/jpeg',
      });

      // Mock sharp for getImageDimensions fallback
      const mockSharpInstance = {
        metadata: jest.fn().mockResolvedValue({
          width: 4000,
          height: 3000,
        }),
      };
      (sharp as any).mockReturnValue(mockSharpInstance);

      mockPhotoRepository.create.mockReturnValue({ id: '2' });
      mockPhotoRepository.save.mockResolvedValue({ id: '2' });

      const result = await service.createBatch(mockFiles);

      expect(result).toHaveLength(1);
    });
  });

  describe('remove', () => {
    it('should delete a photo and its files', async () => {
      const mockPhoto = {
        id: '1',
        title: 'Test Photo',
        originalPath: 'uploads/originals/123.jpg',
        liveVideoPath: null,
      };

      mockPhotoRepository.findOne.mockResolvedValue(mockPhoto);
      mockPhotoRepository.remove.mockResolvedValue(mockPhoto);
      mockStorageService.deleteAllSizes.mockResolvedValue(undefined);

      await service.remove('1');

      expect(mockPhotoRepository.remove).toHaveBeenCalledWith(mockPhoto);
      expect(mockStorageService.deleteAllSizes).toHaveBeenCalled();
    });

    it('should delete Live Photo video file', async () => {
      const mockPhoto = {
        id: '2',
        title: 'Live Photo',
        originalPath: 'uploads/originals/456.heic',
        liveVideoPath: 'uploads/live-videos/456.mov',
      };

      mockPhotoRepository.findOne.mockResolvedValue(mockPhoto);
      mockPhotoRepository.remove.mockResolvedValue(mockPhoto);
      mockStorageService.deleteAllSizes.mockResolvedValue(undefined);
      mockStorageService.deleteFile.mockResolvedValue(undefined);

      await service.remove('2');

      expect(mockStorageService.deleteFile).toHaveBeenCalledWith(
        'uploads/live-videos/456.mov',
      );
    });

    it('should throw NotFoundException when photo not found', async () => {
      mockPhotoRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('999')).rejects.toThrow(NotFoundException);
    });
  });
});
