# Photo Gallery Backend

RESTful API backend for photo gallery built with NestJS and TypeScript. Provides endpoints for photo management, EXIF metadata extraction, image processing, and live photo support.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Architecture](#architecture)
- [Features](#features)
- [Testing](#testing)
- [Documentation](#documentation)

## 🛠️ Tech Stack

- **Framework**: [NestJS](https://nestjs.com/) 10.x
- **Language**: [TypeScript](https://www.typescriptlang.org/) 5.x
- **ORM**: [TypeORM](https://typeorm.io/) (configured for future database integration)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (configured for future use)
- **Image Processing**: [Sharp](https://sharp.pixelplumbing.com/) - High-performance image resizing
- **EXIF Parsing**: [exifr](https://github.com/MikeKovarik/exifr) - Fast EXIF data extraction
- **Cloud Storage**: [Alibaba Cloud OSS](https://www.alibabacloud.com/product/oss) - Object storage service
- **Validation**: [class-validator](https://github.com/typestack/class-validator) & [class-transformer](https://github.com/typestack/class-transformer)
- **Testing**: [Jest](https://jestjs.io/)

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher (or yarn/pnpm)
- **PostgreSQL**: 14.x or higher (optional, for future database features)

### Installation

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   # Server Configuration
   PORT=3001
   NODE_ENV=development
   
   # File Storage
   UPLOAD_DIR=./uploads
   MAX_FILE_SIZE=10485760  # 10MB in bytes
   
   # Alibaba Cloud OSS (Optional - for cloud storage)
   OSS_REGION=oss-cn-shanghai
   OSS_ACCESS_KEY_ID=your_access_key_id
   OSS_ACCESS_KEY_SECRET=your_access_key_secret
   OSS_BUCKET=your_bucket_name
   
   # Database Configuration (for future use)
   # DATABASE_HOST=localhost
   # DATABASE_PORT=5432
   # DATABASE_USER=postgres
   # DATABASE_PASSWORD=password
   # DATABASE_NAME=photo_gallery
   
   # CORS Configuration
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Create upload directories**
   ```bash
   mkdir -p uploads/originals uploads/thumbnails uploads/medium uploads/large uploads/live-videos
   ```

5. **Run development server**
   ```bash
   npm run start:dev
   ```

6. **Verify the API is running**
   
   Navigate to [http://localhost:3001/api](http://localhost:3001/api) in your browser.

### OSS Configuration (Optional)

For cloud storage with Alibaba Cloud OSS, see [OSS_INTEGRATION.md](./OSS_INTEGRATION.md) for detailed setup instructions.

To test OSS connection:
```bash
npm run oss:test
```

### Quick Test

Test the API with curl:

```bash
# Health check
curl http://localhost:3001/api/photos

# Upload a photo
curl -X POST http://localhost:3001/api/photos/upload \
  -F "file=@/path/to/photo.jpg" \
  -F "title=Test Photo" \
  -F "description=A test photo"
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── main.ts                      # Application entry point
│   ├── app.module.ts                # Root module
│   │
│   ├── photos/                      # Photos module
│   │   ├── photos.module.ts        # Module definition
│   │   ├── photos.controller.ts    # REST API endpoints
│   │   ├── photos.service.ts       # Business logic
│   │   ├── photos.controller.spec.ts
│   │   ├── photos.service.spec.ts
│   │   ├── entities/
│   │   │   └── photo.entity.ts     # Photo entity (TypeORM)
│   │   └── dto/
│   │       ├── create-photo.dto.ts # Create photo DTO
│   │       ├── update-photo.dto.ts # Update photo DTO
│   │       ├── photo-query.dto.ts  # Query parameters DTO
│   │       └── photo-response.dto.ts # Response DTO
│   │
│   ├── exif/                        # EXIF parsing module
│   │   ├── exif.module.ts
│   │   ├── exif.service.ts         # EXIF extraction logic
│   │   └── exif.service.spec.ts
│   │
│   ├── storage/                     # File storage module
│   │   ├── storage.module.ts
│   │   ├── storage.service.ts      # File operations & image processing
│   │   └── storage.service.spec.ts
│   │
│   ├── common/                      # Common utilities
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts  # Global exception filter
│   │   ├── interceptors/
│   │   │   └── transform.interceptor.ts  # Response transformation
│   │   └── pipes/
│   │       └── validation.pipe.ts        # Validation pipe
│   │
│   └── config/                      # Configuration files
│       ├── database.config.ts      # Database configuration (future)
│       └── storage.config.ts       # Storage configuration
│
├── uploads/                         # Upload directory (gitignored)
│   ├── originals/                  # Original uploaded photos
│   ├── thumbnails/                 # Thumbnails (400px width)
│   ├── medium/                     # Medium size (1200px width)
│   ├── large/                      # Large size (2400px width)
│   └── live-videos/                # Extracted live photo videos
│
├── test/                            # E2E tests
│   └── app.e2e-spec.ts
│
├── .env.example                     # Environment variables template
├── .eslintrc.js                    # ESLint configuration
├── .prettierrc                     # Prettier configuration
├── nest-cli.json                   # NestJS CLI configuration
├── tsconfig.json                   # TypeScript configuration
├── tsconfig.build.json             # TypeScript build configuration
└── package.json                    # Dependencies and scripts
```

## 📜 Available Scripts

### Development

```bash
# Start development server with hot reload
npm run start:dev

# Start development server in debug mode
npm run start:debug

# Start development server in watch mode
npm run start
```

### Production

```bash
# Build for production
npm run build

# Start production server
npm run start:prod

# Build and start
npm run build && npm run start:prod
```

### Code Quality

```bash
# Run ESLint
npm run lint

# Fix ESLint issues
npm run lint:fix

# Format code with Prettier
npm run format

# Check code formatting
npm run format:check
```

### Testing

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e

# Run specific test file
npm run test -- photos.service.spec.ts
```

### OSS Testing

```bash
# Test OSS connection and configuration
npm run oss:test
```

### Type Checking

```bash
# Run TypeScript type checking
npm run type-check
```

## 🔧 Environment Variables

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# File Storage Configuration
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760  # 10MB in bytes
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/heic,image/heif

# Image Processing
THUMBNAIL_WIDTH=400
MEDIUM_WIDTH=1200
LARGE_WIDTH=2400
IMAGE_QUALITY=85

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Alibaba Cloud OSS Configuration (Optional)
OSS_REGION=oss-cn-shanghai
OSS_ACCESS_KEY_ID=your_access_key_id
OSS_ACCESS_KEY_SECRET=your_access_key_secret
OSS_BUCKET=your_bucket_name

# Database Configuration (for future use)
# DATABASE_HOST=localhost
# DATABASE_PORT=5432
# DATABASE_USER=postgres
# DATABASE_PASSWORD=password
# DATABASE_NAME=photo_gallery
# DATABASE_SYNCHRONIZE=false
# DATABASE_LOGGING=false

# Logging
LOG_LEVEL=debug
```

### Environment Variable Reference

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | `3001` |
| `NODE_ENV` | Environment (development/production) | No | `development` |
| `UPLOAD_DIR` | Upload directory path | No | `./uploads` |
| `MAX_FILE_SIZE` | Max file size in bytes | No | `10485760` (10MB) |
| `ALLOWED_FILE_TYPES` | Allowed MIME types | No | `image/jpeg,image/png,image/heic,image/heif` |
| `THUMBNAIL_WIDTH` | Thumbnail width in pixels | No | `400` |
| `MEDIUM_WIDTH` | Medium image width | No | `1200` |
| `LARGE_WIDTH` | Large image width | No | `2400` |
| `IMAGE_QUALITY` | JPEG quality (1-100) | No | `85` |
| `CORS_ORIGIN` | Allowed CORS origin | No | `http://localhost:3000` |
| `LOG_LEVEL` | Logging level | No | `debug` |

## 🔌 API Endpoints

### Base URL

```
http://localhost:3001/api
```

### Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/photos` | Get paginated photo list |
| GET | `/photos/:id` | Get photo details with EXIF |
| POST | `/photos/upload` | Upload single photo |
| POST | `/photos/upload/batch` | Upload multiple photos |
| DELETE | `/photos/:id` | Delete photo |

### Detailed Endpoint Documentation

#### 1. Get Photos (Paginated)

```http
GET /api/photos?page=1&limit=20&sortBy=createdAt&order=DESC
```

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `sortBy` (optional): Sort field (`createdAt` | `dateTaken`, default: `createdAt`)
- `order` (optional): Sort order (`ASC` | `DESC`, default: `DESC`)

**Response** (200 OK):
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Beautiful Sunset",
      "description": "A stunning sunset photo",
      "thumbnailUrl": "/uploads/thumbnails/xxx.jpg",
      "mediumUrl": "/uploads/medium/xxx.jpg",
      "largeUrl": "/uploads/large/xxx.jpg",
      "originalUrl": "/uploads/originals/xxx.jpg",
      "width": 4000,
      "height": 3000,
      "fileSize": 8388608,
      "mimeType": "image/jpeg",
      "isLivePhoto": false,
      "dateTaken": "2025-10-15T14:30:00Z",
      "createdAt": "2025-11-01T10:00:00Z"
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

#### 2. Get Photo Details

```http
GET /api/photos/:id
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "title": "Beautiful Sunset",
  "description": "A stunning sunset photo",
  "originalUrl": "/uploads/originals/xxx.jpg",
  "largeUrl": "/uploads/large/xxx.jpg",
  "mediumUrl": "/uploads/medium/xxx.jpg",
  "thumbnailUrl": "/uploads/thumbnails/xxx.jpg",
  "isLivePhoto": true,
  "liveVideoUrl": "/uploads/live-videos/xxx.mov",
  "exif": {
    "camera": {
      "make": "FUJIFILM",
      "model": "X-T5",
      "lens": "XF50mmF1.4 R LM WR"
    },
    "settings": {
      "aperture": "f/1.4",
      "shutterSpeed": "1/250",
      "iso": 200,
      "focalLength": "50mm"
    },
    "metadata": {
      "dateTaken": "2025-10-15T14:30:00Z",
      "location": {
        "lat": 31.1433,
        "lng": 121.6580
      },
      "dimensions": {
        "width": 4000,
        "height": 3000
      },
      "fileSize": 8388608
    }
  },
  "createdAt": "2025-11-01T10:00:00Z",
  "updatedAt": "2025-11-01T10:00:00Z"
}
```

#### 3. Upload Photo

```http
POST /api/photos/upload
Content-Type: multipart/form-data
```

**Form Data**:
- `file` (required): Image file
- `title` (optional): Photo title
- `description` (optional): Photo description

**Response** (201 Created):
```json
{
  "id": "uuid",
  "title": "New Photo",
  "thumbnailUrl": "/uploads/thumbnails/xxx.jpg",
  "message": "Photo uploaded successfully"
}
```

#### 4. Upload Multiple Photos

```http
POST /api/photos/upload/batch
Content-Type: multipart/form-data
```

**Form Data**:
- `files` (required): Array of image files

**Response** (201 Created):
```json
{
  "uploaded": 5,
  "photos": [
    {
      "id": "uuid-1",
      "title": "Photo 1",
      "thumbnailUrl": "/uploads/thumbnails/xxx-1.jpg"
    },
    {
      "id": "uuid-2",
      "title": "Photo 2",
      "thumbnailUrl": "/uploads/thumbnails/xxx-2.jpg"
    }
  ]
}
```

#### 5. Delete Photo

```http
DELETE /api/photos/:id
```

**Response** (200 OK):
```json
{
  "message": "Photo deleted successfully"
}
```

### Error Responses

All endpoints return consistent error responses:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2025-11-17T10:00:00Z",
  "path": "/api/photos/upload"
}
```

**Common Status Codes**:
- `400` - Bad Request (validation errors)
- `404` - Not Found (photo not found)
- `413` - Payload Too Large (file size exceeded)
- `415` - Unsupported Media Type (invalid file type)
- `500` - Internal Server Error

See [`docs/API.md`](../docs/API.md) in the root directory for complete API documentation.

## 🏗️ Architecture

### Module Architecture

```
┌─────────────────────────────────────┐
│          App Module (Root)          │
└─────────────────────────────────────┘
                 │
        ┌────────┼────────┐
        │        │        │
┌───────▼──┐ ┌──▼─────┐ ┌▼────────┐
│ Photos   │ │ EXIF   │ │ Storage │
│ Module   │ │ Module │ │ Module  │
└──────────┘ └────────┘ └─────────┘
```

### Request Flow

```
Client Request
      ↓
Global Exception Filter
      ↓
Validation Pipe
      ↓
Controller (Route Handler)
      ↓
Service (Business Logic)
      ↓
├─→ EXIF Service (Parse metadata)
├─→ Storage Service (Save & process files)
└─→ Repository (Database operations - future)
      ↓
Transform Interceptor
      ↓
Response to Client
```

### Service Layer Design

**PhotosService**: Orchestrates photo operations
- Coordinates between EXIF and Storage services
- Handles business logic
- Manages data persistence (future)

**ExifService**: EXIF metadata extraction
- Parses EXIF data using exifr
- Detects live photos
- Extracts video components from live photos

**StorageService**: File operations
- Saves original files
- Generates multiple image sizes using Sharp
- Manages file deletion
- Handles file system operations

## ✨ Features

### Image Processing

1. **Multiple Size Generation**
   - Thumbnail: 400px width (for gallery view)
   - Medium: 1200px width (for preview)
   - Large: 2400px width (for detail view)
   - Original: Preserved as uploaded

2. **Format Support**
   - JPEG
   - PNG
   - HEIC/HEIF (Apple formats)
   - Live Photos (HEIC/JPG + MOV)

3. **Optimization**
   - Automatic image compression
   - Quality optimization (85% JPEG quality)
   - Maintains aspect ratio
   - Preserves EXIF orientation

### EXIF Metadata Extraction

Extracts comprehensive metadata:
- **Camera Information**: Make, model, lens
- **Shooting Parameters**: Aperture, shutter speed, ISO, focal length
- **Date & Time**: When the photo was taken
- **GPS Location**: Latitude and longitude (if available)
- **Image Properties**: Dimensions, file size, MIME type

### Live Photo Support

- Detects Apple Live Photos (HEIC/JPG + MOV)
- Extracts video component
- Stores video separately
- Provides video URL in API response

### Error Handling

- Global exception filter for consistent error responses
- Validation pipe for request validation
- Graceful error handling with appropriate status codes
- Detailed error messages for debugging

### API Features

- RESTful design principles
- Pagination support
- Sorting and filtering
- Request validation
- Response transformation
- CORS support

## 🧪 Testing

### Unit Tests

Run unit tests with Jest:

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:cov
```

**Test Coverage**:
- Service layer tests
- Controller tests
- EXIF parsing tests
- Storage service tests

**Example Test Files**:
- `src/photos/photos.service.spec.ts`
- `src/photos/photos.controller.spec.ts`
- `src/exif/exif.service.spec.ts`
- `src/storage/storage.service.spec.ts`

### E2E Tests

```bash
# Run e2e tests
npm run test:e2e
```

### Writing Tests

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { PhotosService } from './photos.service';

describe('PhotosService', () => {
  let service: PhotosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PhotosService],
    }).compile();

    service = module.get<PhotosService>(PhotosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a photo', async () => {
    const result = await service.create(mockFile);
    expect(result).toHaveProperty('id');
  });
});
```

## 📚 Documentation

### Code Documentation

Key services include JSDoc comments:

```typescript
/**
 * ExifService handles EXIF metadata extraction from image files.
 * Supports standard EXIF data, GPS information, and live photo detection.
 */
@Injectable()
export class ExifService {
  /**
   * Parses EXIF data from an image file.
   * 
   * @param filePath - Path to the image file
   * @returns Parsed EXIF data including camera info, settings, and metadata
   * @throws Error if file cannot be read or parsed
   */
  async parseExif(filePath: string): Promise<ExifData> {
    // Implementation
  }
}
```

### API Documentation

Complete API documentation is available in [`docs/API.md`](../docs/API.md) in the root directory.

## 🐛 Troubleshooting

### Common Issues

**Issue**: Port already in use
- **Solution**: Change `PORT` in `.env` or kill the process using port 3001
  ```bash
  # Windows
  netstat -ano | findstr :3001
  taskkill /PID <PID> /F
  
  # Linux/Mac
  lsof -ti:3001 | xargs kill -9
  ```

**Issue**: Upload directory not found
- **Solution**: Create upload directories manually:
  ```bash
  mkdir -p uploads/originals uploads/thumbnails uploads/medium uploads/large uploads/live-videos
  ```

**Issue**: EXIF parsing fails
- **Solution**: Ensure the image file has valid EXIF data
- **Solution**: Check file format is supported (JPEG, PNG, HEIC)

**Issue**: Image processing errors
- **Solution**: Verify Sharp is properly installed: `npm rebuild sharp`
- **Solution**: Check file permissions on upload directory

**Issue**: CORS errors
- **Solution**: Update `CORS_ORIGIN` in `.env` to match frontend URL
- **Solution**: Ensure frontend is running on the specified origin

### Debug Mode

Enable detailed logging:

```env
LOG_LEVEL=debug
NODE_ENV=development
```

This will log:
- Incoming requests
- EXIF parsing details
- Image processing steps
- File system operations

## 🚀 Deployment

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm run start:prod
```

### Environment Configuration

For production, update `.env`:

```env
NODE_ENV=production
PORT=3001
LOG_LEVEL=info
CORS_ORIGIN=https://your-frontend-domain.com
```

### Docker Deployment (Optional)

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
COPY uploads ./uploads
EXPOSE 3001
CMD ["node", "dist/main"]
```

## 🤝 Contributing

1. Follow NestJS best practices
2. Write tests for new features
3. Update documentation as needed
4. Ensure all tests pass before submitting PR
5. Follow the existing code style (ESLint + Prettier)

## 📄 License

UNLICENSED
