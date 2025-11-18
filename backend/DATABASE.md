# Database Setup and Management

This document describes the PostgreSQL database integration for the Photo Gallery application.

## Prerequisites

- PostgreSQL 12 or higher installed and running
- PostgreSQL server accessible at `localhost:5432`
- PostgreSQL user with database creation privileges

## Configuration

Database connection parameters are configured in the `.env` file:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=pg0106forgallery
DB_DATABASE=photo_gallery
```

## Initial Setup

### 1. Create Database

Run the database setup script to create the database and enable required extensions:

```bash
npm run db:setup
```

This script will:
- Create the `photo_gallery` database if it doesn't exist
- Enable the `uuid-ossp` extension for UUID generation
- Grant necessary privileges

### 2. Run Migrations

Execute database migrations to create the schema:

```bash
npm run migration:run
```

This will create the `photos` table with all required columns and indexes.

## Database Schema

### Photos Table

The `photos` table stores all photo metadata and EXIF information:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key (auto-generated) |
| title | varchar | Photo title |
| description | text | Photo description (optional) |
| originalPath | varchar | Path to original image file |
| thumbnailPath | varchar | Path to thumbnail image |
| mediumPath | varchar | Path to medium-sized image |
| largePath | varchar | Path to large-sized image |
| isLivePhoto | boolean | Whether this is a Live Photo |
| liveVideoPath | varchar | Path to Live Photo video (optional) |
| cameraMake | varchar | Camera manufacturer (EXIF) |
| cameraModel | varchar | Camera model (EXIF) |
| lensModel | varchar | Lens model (EXIF) |
| aperture | decimal(3,1) | Aperture value (EXIF) |
| shutterSpeed | varchar | Shutter speed (EXIF) |
| iso | int | ISO value (EXIF) |
| focalLength | decimal(5,1) | Focal length in mm (EXIF) |
| dateTaken | timestamp | Date photo was taken (EXIF) |
| latitude | decimal(10,7) | GPS latitude (EXIF) |
| longitude | decimal(10,7) | GPS longitude (EXIF) |
| width | int | Image width in pixels |
| height | int | Image height in pixels |
| fileSize | bigint | File size in bytes |
| mimeType | varchar | MIME type (e.g., image/jpeg) |
| createdAt | timestamp | Record creation timestamp |
| updatedAt | timestamp | Record update timestamp |

### Indexes

The following indexes are created for query optimization:

- `IDX_photos_createdAt` - For sorting by upload date
- `IDX_photos_dateTaken` - For sorting by capture date
- `IDX_photos_isLivePhoto` - For filtering Live Photos

## Migration Commands

### Run Migrations

Apply all pending migrations:

```bash
npm run migration:run
```

### Revert Last Migration

Undo the most recent migration:

```bash
npm run migration:revert
```

### Show Migration Status

Display which migrations have been executed:

```bash
npm run migration:show
```

### Generate New Migration

Generate a migration based on entity changes:

```bash
npm run migration:generate -- src/migrations/MigrationName
```

### Create Empty Migration

Create a new empty migration file:

```bash
npm run migration:create -- src/migrations/MigrationName
```

## Testing Database Operations

Run the database test script to verify CRUD operations:

```bash
npm run db:test
```

This script tests:
- Creating a photo record
- Reading a photo by ID
- Updating a photo
- Listing photos with pagination
- Deleting a photo

## TypeORM Configuration

The application uses TypeORM for database operations. Configuration is split into two files:

### 1. Application Configuration (`src/config/database.config.ts`)

Used by the NestJS application at runtime:
- Enables `synchronize` in development mode for automatic schema updates
- Uses `migrationsRun` in production to apply migrations on startup
- Configures logging in development mode

### 2. CLI Configuration (`src/config/typeorm.config.ts`)

Used by TypeORM CLI for running migrations:
- Disables `synchronize` to prevent automatic schema changes
- Specifies migration file locations
- Used by migration commands

## Development vs Production

### Development Mode

In development (`NODE_ENV=development`):
- `synchronize: true` - Schema is automatically updated based on entities
- `logging: true` - SQL queries are logged to console
- Migrations are optional but recommended

### Production Mode

In production (`NODE_ENV=production`):
- `synchronize: false` - Schema changes only via migrations
- `migrationsRun: true` - Migrations run automatically on startup
- `logging: false` - SQL queries are not logged
- Migrations are required for schema changes

## Troubleshooting

### Database Connection Errors

If you encounter connection errors:

1. Verify PostgreSQL is running:
   ```bash
   # Check if PostgreSQL service is running
   # Windows: Check Services
   # Linux/Mac: sudo systemctl status postgresql
   ```

2. Verify connection parameters in `.env` file

3. Test connection manually:
   ```bash
   psql -U postgres -h localhost -p 5432
   ```

### Migration Errors

If migrations fail:

1. Check migration status:
   ```bash
   npm run migration:show
   ```

2. Manually revert if needed:
   ```bash
   npm run migration:revert
   ```

3. Drop and recreate database (development only):
   ```sql
   DROP DATABASE photo_gallery;
   ```
   Then run `npm run db:setup` and `npm run migration:run`

### Schema Sync Issues

If entity changes don't reflect in the database:

1. In development, restart the application (synchronize will update schema)
2. In production, create and run a migration:
   ```bash
   npm run migration:generate -- src/migrations/UpdateSchema
   npm run migration:run
   ```

## Best Practices

1. **Always use migrations in production** - Never rely on `synchronize`
2. **Test migrations** - Run migrations on a staging database first
3. **Backup before migrations** - Always backup production data before running migrations
4. **Version control migrations** - Commit migration files to git
5. **One-way migrations** - Avoid modifying existing migration files
6. **Descriptive names** - Use clear, descriptive names for migrations

## Data Persistence

The PhotosService uses TypeORM Repository pattern for all database operations:

- `findAll()` - Paginated photo listing with sorting
- `findOne()` - Retrieve single photo by ID
- `create()` - Create new photo record with EXIF data
- `createBatch()` - Batch photo upload
- `remove()` - Delete photo and associated files

All operations are transactional and include proper error handling.
