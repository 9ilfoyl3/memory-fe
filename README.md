# Photo Gallery

A modern photo gallery web application with waterfall layout, EXIF data display, and live photo support.

## Project Structure

This is a monorepo containing both frontend and backend applications:

```
photo-gallery/
├── frontend/          # Next.js frontend application
├── backend/           # NestJS backend API
└── .kiro/            # Kiro specs and configuration
```

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- Zustand

### Backend
- NestJS
- TypeScript
- TypeORM
- PostgreSQL
- Sharp (image processing)
- exifr (EXIF parsing)

## Quick Start

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Frontend will run on [http://localhost:3000](http://localhost:3000)

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run start:dev
```

Backend API will run on [http://localhost:3001](http://localhost:3001)

## Features

- 📸 Waterfall layout photo gallery
- 🔍 Photo detail view with EXIF information
- 🎬 Live photo support
- ♾️ Infinite scroll
- 🎨 Smooth page transitions
- 📱 Responsive design
- ⚡ Image lazy loading and optimization

## Development

See individual README files in `frontend/` and `backend/` directories for detailed development instructions.

## Documentation

Project specifications and implementation plans are available in `.kiro/specs/photo-gallery/`:
- `requirements.md` - Feature requirements
- `design.md` - System design
- `tasks.md` - Implementation tasks

## License

UNLICENSED
