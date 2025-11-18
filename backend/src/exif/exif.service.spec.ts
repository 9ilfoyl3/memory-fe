import { Test, TestingModule } from '@nestjs/testing';
import { ExifService } from './exif.service';
import * as exifr from 'exifr';
import * as fs from 'fs/promises';

jest.mock('exifr');
jest.mock('fs/promises');

describe('ExifService', () => {
  let service: ExifService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExifService],
    }).compile();

    service = module.get<ExifService>(ExifService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('parseExif', () => {
    it('should parse EXIF data successfully', async () => {
      const mockExifData = {
        Make: 'FUJIFILM',
        Model: 'X-T5',
        LensModel: 'XF50mmF1.4 R LM WR',
        FNumber: 1.4,
        ExposureTime: 0.004,
        ISO: 200,
        FocalLength: 50,
        DateTimeOriginal: '2025-10-15T14:30:00Z',
        latitude: 31.1433,
        longitude: 121.658,
        ImageWidth: 4000,
        ImageHeight: 3000,
      };

      (exifr.parse as jest.Mock).mockResolvedValue(mockExifData);

      const result = await service.parseExif('/path/to/image.jpg');

      expect(result).toEqual({
        camera: {
          make: 'FUJIFILM',
          model: 'X-T5',
          lens: 'XF50mmF1.4 R LM WR',
        },
        settings: {
          aperture: 1.4,
          shutterSpeed: '1/250',
          iso: 200,
          focalLength: 50,
        },
        metadata: {
          dateTaken: new Date('2025-10-15T14:30:00Z'),
          location: {
            lat: 31.1433,
            lng: 121.658,
          },
          dimensions: {
            width: 4000,
            height: 3000,
          },
        },
      });
    });

    it('should return empty object when no EXIF data found', async () => {
      (exifr.parse as jest.Mock).mockResolvedValue(null);

      const result = await service.parseExif('/path/to/image.jpg');

      expect(result).toEqual({});
    });

    it('should handle partial EXIF data', async () => {
      const mockExifData = {
        Make: 'Canon',
        Model: 'EOS R5',
        ISO: 400,
      };

      (exifr.parse as jest.Mock).mockResolvedValue(mockExifData);

      const result = await service.parseExif('/path/to/image.jpg');

      expect(result.camera).toEqual({
        make: 'Canon',
        model: 'EOS R5',
      });
      expect(result.settings).toEqual({
        iso: 400,
      });
      expect(result.metadata).toBeUndefined();
    });

    it('should handle EXIF parsing errors', async () => {
      (exifr.parse as jest.Mock).mockRejectedValue(new Error('Parse error'));

      const result = await service.parseExif('/path/to/image.jpg');

      expect(result).toEqual({});
    });
  });

  describe('isLivePhoto', () => {
    it('should return false for non-supported file extensions', async () => {
      const result = await service.isLivePhoto('/path/to/image.png');

      expect(result).toBe(false);
    });

    it('should detect Live Photo with QuickTime signature and metadata', async () => {
      const mockBuffer = Buffer.from('some data with ftypqt signature');
      (fs.readFile as jest.Mock).mockResolvedValue(mockBuffer);
      (exifr.parse as jest.Mock).mockResolvedValue({
        ContentIdentifier: 'ABC123',
      });

      const result = await service.isLivePhoto('/path/to/image.heic');

      expect(result).toBe(true);
    });

    it('should return false when no QuickTime signature found', async () => {
      const mockBuffer = Buffer.from('regular image data');
      (fs.readFile as jest.Mock).mockResolvedValue(mockBuffer);

      const result = await service.isLivePhoto('/path/to/image.jpg');

      expect(result).toBe(false);
    });

    it('should handle errors gracefully', async () => {
      (fs.readFile as jest.Mock).mockRejectedValue(
        new Error('File read error'),
      );

      const result = await service.isLivePhoto('/path/to/image.heic');

      expect(result).toBe(false);
    });
  });

  describe('extractLiveVideo', () => {
    it('should extract video from Live Photo', async () => {
      const mockBuffer = Buffer.concat([
        Buffer.from('image data'),
        Buffer.from([0x00, 0x00, 0x00, 0x20]), // size field
        Buffer.from('ftyp'), // QuickTime signature
        Buffer.from('video data'),
      ]);

      (fs.readFile as jest.Mock).mockResolvedValue(mockBuffer);
      (fs.mkdir as jest.Mock).mockResolvedValue(undefined);
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);

      const result = await service.extractLiveVideo(
        '/path/to/image.heic',
        '/path/to/output.mov',
      );

      expect(result).toBe('/path/to/output.mov');
      expect(fs.writeFile).toHaveBeenCalled();
    });

    it('should return null when no MOV data found', async () => {
      const mockBuffer = Buffer.from('regular image data without ftyp');
      (fs.readFile as jest.Mock).mockResolvedValue(mockBuffer);

      const result = await service.extractLiveVideo(
        '/path/to/image.jpg',
        '/path/to/output.mov',
      );

      expect(result).toBe(null);
    });

    it('should handle extraction errors', async () => {
      (fs.readFile as jest.Mock).mockRejectedValue(new Error('Read error'));

      const result = await service.extractLiveVideo(
        '/path/to/image.heic',
        '/path/to/output.mov',
      );

      expect(result).toBe(null);
    });
  });
});
