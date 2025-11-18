# Photo Gallery

A modern, full-stack photo gallery web application featuring waterfall layout, EXIF metadata display, live photo support, and smooth page transitions. Built with Next.js and NestJS for optimal performance and developer experience.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Development](#development)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Performance Optimizations](#performance-optimizations)
- [Documentation](#documentation)
- [License](#license)

## 🎯 Overview

This photo gallery application provides a seamless experience for browsing and viewing photos with detailed EXIF information. The application uses a modern tech stack with Next.js 14 (App Router) for the frontend and NestJS for the backend API, ensuring type safety, performance, and maintainability.

### Key Highlights

- **Responsive Waterfall Layout**: Automatically adjusts column count based on screen size
- **EXIF Metadata**: Displays camera settings, lens information, and shooting parameters
- **Live Photo Support**: Detects and plays Apple Live Photos with video components
- **Smooth Animations**: Shared element transitions between gallery and detail views
- **Infinite Scroll**: Seamless loading of additional photos as you scroll
- **Performance Optimized**: Image lazy loading, caching, and multiple size variants

## ✨ Features

### Gallery View
- 📸 **Waterfall Layout**: Responsive masonry grid that preserves image aspect ratios
- ♾️ **Infinite Scroll**: Automatic loading of more photos as you reach the bottom
- 🎨 **Smooth Transitions**: Animated transitions when navigating to photo details
- 📱 **Responsive Design**: Optimized for mobile, tablet, and desktop devices
- 🏷️ **Live Photo Indicators**: Visual badges for photos with video components

### Photo Detail View
- 🔍 **High-Resolution Display**: View photos in their full quality
- 📊 **EXIF Information Panel**: Comprehensive metadata including:
  - Camera make and model
  - Lens information
  - Shooting parameters (aperture, shutter speed, ISO, focal length)
  - Date and time taken
  - GPS location (if available)
  - Image dimensions and file size
- 🎬 **Live Photo Playback**: Play and loop live photo videos
- 🖼️ **Thumbnail Navigation**: Quick navigation between photos
- ⌨️ **Keyboard Controls**: Arrow keys for navigation, Escape to close

### Backend Features
- 📤 **Photo Upload**: Single and batch upload support
- 🖼️ **Image Processing**: Automatic generation of multiple sizes (thumbnail, medium, large)
- 📋 **EXIF Parsing**: Extraction of comprehensive metadata from images
- 🎥 **Live Photo Detection**: Automatic detection and extraction of video components
- 🗄️ **RESTful API**: Clean, well-documented API endpoints
- ✅ **Validation**: Request validation and error handling

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Data Fetching**: [SWR](https://swr.vercel.app/) (stale-while-revalidate)
- **Testing**: [Jest](https://jestjs.io/), [React Testing Library](https://testing-library.com/), [Playwright](https://playwright.dev/)

### Backend
- **Framework**: [NestJS](https://nestjs.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **ORM**: [TypeORM](https://typeorm.io/) (configured for future use)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (configured for future use)
- **Image Processing**: [Sharp](https://sharp.pixelplumbing.com/)
- **EXIF Parsing**: [exifr](https://github.com/MikeKovarik/exifr)
- **Validation**: [class-validator](https://github.com/typestack/class-validator)
- **Testing**: [Jest](https://jestjs.io/)

## 📁 Project Structure

This is a monorepo containing both frontend and backend applications:

```
photo-gallery/
├── frontend/              # Next.js frontend application
│   ├── app/              # Next.js App Router pages
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui components
│   │   ├── gallery/     # Gallery view components
│   │   ├── detail/      # Detail view components
│   │   ├── shared/      # Shared components
│   │   └── providers/   # Context providers
│   ├── lib/             # Utilities and helpers
│   │   ├── api/        # API client
│   │   ├── hooks/      # Custom React hooks
│   │   ├── store/      # Zustand state management
│   │   └── utils/      # Utility functions
│   ├── types/          # TypeScript type definitions
│   └── public/         # Static assets
├── backend/              # NestJS backend API
│   ├── src/
│   │   ├── photos/      # Photos module (controller, service, entities)
│   │   ├── exif/        # EXIF parsing service
│   │   ├── storage/     # File storage service
│   │   ├── common/      # Common utilities (filters, interceptors)
│   │   └── config/      # Configuration files
│   ├── uploads/         # Upload directory
│   │   ├── originals/  # Original photos
│   │   ├── thumbnails/ # Thumbnail images (400px)
│   │   ├── medium/     # Medium images (1200px)
│   │   ├── large/      # Large images (2400px)
│   │   └── live-videos/ # Live photo videos
│   └── test/           # Test files
├── tests/               # E2E tests (Playwright)
├── docs/                # Additional documentation
└── .kiro/              # Kiro specs and configuration
    └── specs/photo-gallery/
        ├── requirements.md  # Feature requirements
        ├── design.md       # System design
        └── tasks.md        # Implementation tasks
```

## 🚀 Quick Start

### Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher (or yarn/pnpm)
- **PostgreSQL**: 14.x or higher (optional, for future database features)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd photo-gallery
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install frontend dependencies
   cd frontend
   npm install
   
   # Install backend dependencies
   cd ../backend
   npm install
   ```

3. **Configure environment variables**
   
   **Frontend** (`frontend/.env.local`):
   ```bash
   cd frontend
   cp .env.example .env.local
   ```
   
   Edit `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```
   
   **Backend** (`backend/.env`):
   ```bash
   cd backend
   cp .env.example .env
   ```
   
   Edit `.env`:
   ```env
   PORT=3001
   UPLOAD_DIR=./uploads
   # Database configuration (for future use)
   # DATABASE_HOST=localhost
   # DATABASE_PORT=5432
   # DATABASE_USER=postgres
   # DATABASE_PASSWORD=password
   # DATABASE_NAME=photo_gallery
   ```

4. **Start the development servers**
   
   **Backend** (Terminal 1):
   ```bash
   cd backend
   npm run start:dev
   ```
   Backend API will run on [http://localhost:3001](http://localhost:3001)
   
   **Frontend** (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on [http://localhost:3000](http://localhost:3000)

5. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## 💻 Development

### Frontend Development

```bash
cd frontend

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linter
npm run lint

# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch
```

### Backend Development

```bash
cd backend

# Start development server with hot reload
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod

# Run linter
npm run lint

# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run e2e tests
npm run test:e2e
```

### Code Style

Both frontend and backend use ESLint and Prettier for code formatting:

```bash
# Format code
npm run format

# Check formatting
npm run format:check
```

## 🧪 Testing

### Unit Tests

**Frontend**:
```bash
cd frontend
npm run test
```

Tests include:
- Component rendering tests
- Custom hooks tests
- Utility function tests

**Backend**:
```bash
cd backend
npm run test
```

Tests include:
- Service layer tests
- Controller tests
- EXIF parsing tests
- Storage service tests

### E2E Tests

End-to-end tests using Playwright:

```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run E2E tests
npm run test:e2e

# Run E2E tests in UI mode
npm run test:e2e:ui

# Run E2E tests in headed mode
npm run test:e2e:headed
```

E2E test coverage:
- Gallery page loading and infinite scroll
- Photo detail page navigation
- Page transitions and animations
- Live photo playback

## 📚 API Documentation

Detailed API documentation is available in [`docs/API.md`](./docs/API.md).

### Quick Reference

**Base URL**: `http://localhost:3001/api`

**Endpoints**:
- `GET /photos` - Get paginated photo list
- `GET /photos/:id` - Get photo details with EXIF data
- `POST /photos/upload` - Upload single photo
- `POST /photos/upload/batch` - Upload multiple photos
- `DELETE /photos/:id` - Delete photo

See [API Documentation](./docs/API.md) for detailed request/response examples.

## ⚡ Performance Optimizations

### Frontend Optimizations

1. **Image Optimization**
   - Next.js Image component with automatic optimization
   - Lazy loading with Intersection Observer
   - Multiple image sizes (thumbnail, medium, large)
   - Blur placeholder for smooth loading

2. **Caching Strategy**
   - Two-layer caching: Axios interceptor + SWR
   - HTTP-level caching with sessionStorage
   - Stale-while-revalidate for optimal UX
   - Request deduplication

3. **Code Splitting**
   - Dynamic imports for detail page components
   - Route-based code splitting with Next.js
   - Optimized bundle size

4. **Preloading**
   - Adjacent photo preloading in detail view
   - Link prefetching for navigation

### Backend Optimizations

1. **Image Processing**
   - Sharp for fast image resizing
   - Multiple size generation (400px, 1200px, 2400px)
   - Efficient thumbnail generation

2. **Response Optimization**
   - Gzip compression
   - Pagination for large datasets
   - Efficient EXIF parsing

3. **Future Optimizations** (planned)
   - Redis caching for hot data
   - Database query optimization with indexes
   - CDN integration for static assets

## 📖 Documentation

### Project Documentation

- **[Requirements](./kiro/specs/photo-gallery/requirements.md)**: Detailed feature requirements using EARS patterns
- **[Design](./kiro/specs/photo-gallery/design.md)**: System architecture and design decisions
- **[Tasks](./kiro/specs/photo-gallery/tasks.md)**: Implementation task list and progress
- **[API Documentation](./docs/API.md)**: Complete API reference

### Component Documentation

- **[Frontend README](./frontend/README.md)**: Frontend-specific documentation
- **[Backend README](./backend/README.md)**: Backend-specific documentation
- **[Caching Strategy](./frontend/lib/api/CACHING.md)**: Detailed caching implementation
- **[Image Optimization](./frontend/lib/utils/IMAGE_OPTIMIZATION.md)**: Image optimization guide
- **[Error Handling](./frontend/lib/utils/ERROR_HANDLING.md)**: Error handling patterns

### Code Documentation

Key files include JSDoc comments for better IDE support and documentation generation.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

UNLICENSED

---

**Built with ❤️ using Next.js and NestJS**
