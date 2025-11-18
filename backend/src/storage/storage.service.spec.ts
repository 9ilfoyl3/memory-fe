import { Test, TestingModule } from '@nestjs/testing';
import { StorageService } from './storage.service';
import { promises as fs } from 'fs';
import * as sharp from 'sharp';

jest.mock('fs', () => ({
  promises: {
    mkdir: jest.fn(),
    writeFile: jest.fn(),
    unlink: jest.fn(),
    stat: jest.fn(),
  },
}));

jest.mock('sharp');

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StorageService],
    }).compile();

    service = module.get<StorageService>(StorageService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('saveOriginal', () => {
    it('should save original file successfully', async () => {
      const mockBuffer = Buffer.from('image data');
      const filename = 'test-image.jpg';

      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);

      const result = await service.saveOriginal(mockBuffer, filename);

      expect(result).toContain(filename);
      expect(fs.writeFile).toHaveBeenCalledWith(
        expect.stringContaining(filename),
        mockBuffer,
      );
    });

    it('should throw error when file save fails', async () => {
      const mockBuffer = Buffer.from('image data');
      (fs.writeFile as jest.Mock).mockRejectedValue(new Error('Write error'));

      await expect(
        service.saveOriginal(mockBuffer, 'test.jpg'),
      ).rejects.toThrow('Write error');
    });
  });

  describe('generateThumbnail', () => {
    it('should generate thumbnail successfully', async () => {
      const mockSharpInstance = {
        resize: jest.fn().mockReturnThis(),
        jpeg: jest.fn().mockReturnThis(),
        toFile: jest.fn().mockResolvedValue(undefined),
      };

      (sharp as any).mockReturnValue(mockSharpInstance);

      const result = await service.generateThumbnail(
        '/path/to/original.jpg',
        'thumbnail.jpg',
      );

      expect(result).toContain('thumbnail.jpg');
      expect(mockSharpInstance.resize).toHaveBeenCalledWith(
        400,
        null,
        expect.any(Object),
      );
      expect(mockSharpInstance.jpeg).toHaveBeenCalledWith({ quality: 85 });
      expect(mockSharpInstance.toFile).toHaveBeenCalled();
    });

    it('should throw error when thumbnail generation fails', async () => {
      const mockSharpInstance = {
        resize: jest.fn().mockReturnThis(),
        jpeg: jest.fn().mockReturnThis(),
        toFile: jest.fn().mockRejectedValue(new Error('Sharp error')),
      };

      (sharp as any).mockReturnValue(mockSharpInstance);

      await expect(
        service.generateThumbnail('/path/to/original.jpg', 'thumbnail.jpg'),
      ).rejects.toThrow('Sharp error');
    });
  });

  describe('generateMultipleSizes', () => {
    it('should generate all sizes successfully', async () => {
      const mockSharpInstance = {
        resize: jest.fn().mockReturnThis(),
        jpeg: jest.fn().mockReturnThis(),
        toFile: jest.fn().mockResolvedValue(undefined),
      };

      (sharp as any).mockReturnValue(mockSharpInstance);

      const result = await service.generateMultipleSizes(
        '/path/to/original.jpg',
        'test-image',
      );

      expect(result).toHaveProperty('thumbnail');
      expect(result).toHaveProperty('medium');
      expect(result).toHaveProperty('large');
      expect(result.thumbnail).toContain('test-image.jpg');
      expect(result.medium).toContain('test-image.jpg');
      expect(result.large).toContain('test-image.jpg');

      // Should be called 3 times (thumbnail, medium, large)
      expect(mockSharpInstance.toFile).toHaveBeenCalledTimes(3);
    });

    it('should throw error when size generation fails', async () => {
      const mockSharpInstance = {
        resize: jest.fn().mockReturnThis(),
        jpeg: jest.fn().mockReturnThis(),
        toFile: jest.fn().mockRejectedValue(new Error('Generation error')),
      };

      (sharp as any).mockReturnValue(mockSharpInstance);

      await expect(
        service.generateMultipleSizes('/path/to/original.jpg', 'test-image'),
      ).rejects.toThrow('Generation error');
    });
  });

  describe('deleteFile', () => {
    it('should delete file successfully', async () => {
      (fs.unlink as jest.Mock).mockResolvedValue(undefined);

      await service.deleteFile('/path/to/file.jpg');

      expect(fs.unlink).toHaveBeenCalledWith('/path/to/file.jpg');
    });

    it('should handle file not found gracefully', async () => {
      const error: any = new Error('File not found');
      error.code = 'ENOENT';
      (fs.unlink as jest.Mock).mockRejectedValue(error);

      await expect(
        service.deleteFile('/path/to/file.jpg'),
      ).resolves.not.toThrow();
    });

    it('should throw error for other deletion errors', async () => {
      (fs.unlink as jest.Mock).mockRejectedValue(
        new Error('Permission denied'),
      );

      await expect(service.deleteFile('/path/to/file.jpg')).rejects.toThrow(
        'Permission denied',
      );
    });
  });

  describe('deleteAllSizes', () => {
    it('should delete all size variants', async () => {
      (fs.unlink as jest.Mock).mockResolvedValue(undefined);

      await service.deleteAllSizes('test-image', '/path/to/original.jpg');

      // Should attempt to delete original + 3 sizes
      expect(fs.unlink).toHaveBeenCalledTimes(4);
    });

    it('should handle partial deletion failures', async () => {
      (fs.unlink as jest.Mock)
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error('Delete error'))
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined);

      await expect(
        service.deleteAllSizes('test-image', '/path/to/original.jpg'),
      ).resolves.not.toThrow();
    });
  });

  describe('getFileStats', () => {
    it('should return file stats successfully', async () => {
      const mockStats = { size: 1024000 };
      const mockMetadata = { format: 'jpeg' };

      (fs.stat as jest.Mock).mockResolvedValue(mockStats);

      const mockSharpInstance = {
        metadata: jest.fn().mockResolvedValue(mockMetadata),
      };
      (sharp as any).mockReturnValue(mockSharpInstance);

      const result = await service.getFileStats('/path/to/file.jpg');

      expect(result).toEqual({
        size: 1024000,
        mimeType: 'image/jpeg',
      });
    });

    it('should throw error when stats retrieval fails', async () => {
      (fs.stat as jest.Mock).mockRejectedValue(new Error('Stat error'));

      await expect(service.getFileStats('/path/to/file.jpg')).rejects.toThrow(
        'Stat error',
      );
    });
  });
});
