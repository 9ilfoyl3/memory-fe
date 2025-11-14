# Photo Gallery Backend

RESTful API backend for photo gallery built with NestJS and TypeScript.

## Tech Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **ORM**: TypeORM
- **Database**: PostgreSQL (预留配置)
- **Image Processing**: Sharp
- **EXIF Parsing**: exifr
- **Validation**: class-validator

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- PostgreSQL (optional, for future use)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Run development server
npm run start:dev
```

API will be available at [http://localhost:3001](http://localhost:3001)

## Project Structure

```
backend/
├── src/
│   ├── main.ts              # Application entry point
│   ├── app.module.ts        # Root module
│   ├── photos/              # Photos module
│   ├── exif/                # EXIF parsing module
│   ├── storage/             # File storage module
│   ├── common/              # Common utilities
│   │   ├── filters/         # Exception filters
│   │   ├── interceptors/    # Interceptors
│   │   └── pipes/           # Pipes
│   └── config/              # Configuration
├── uploads/                 # Upload directory
│   ├── originals/          # Original photos
│   ├── thumbnails/         # Thumbnails
│   └── live-videos/        # Live photo videos
└── test/                    # Tests
```

## Available Scripts

- `npm run start:dev` - Start development server with watch mode
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run e2e tests

## API Endpoints

### Photos

- `GET /api/photos` - Get paginated photo list
- `GET /api/photos/:id` - Get photo details
- `POST /api/photos/upload` - Upload single photo
- `POST /api/photos/upload/batch` - Upload multiple photos
- `DELETE /api/photos/:id` - Delete photo

## Features

- RESTful API design
- EXIF metadata extraction
- Multiple image size generation
- Live photo detection and processing
- File upload handling
- Error handling and validation
