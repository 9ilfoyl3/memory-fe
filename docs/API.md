# Photo Gallery API Documentation

Complete API reference for the Photo Gallery backend service.

## Table of Contents

- [Overview](#overview)
- [Base URL](#base-url)
- [Authentication](#authentication)
- [Common Headers](#common-headers)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Endpoints](#endpoints)
  - [Photos](#photos)
    - [Get Photos](#get-photos)
    - [Get Photo by ID](#get-photo-by-id)
    - [Upload Photo](#upload-photo)
    - [Upload Multiple Photos](#upload-multiple-photos)
    - [Delete Photo](#delete-photo)
- [Data Models](#data-models)
- [Examples](#examples)

## Overview

The Photo Gallery API is a RESTful service that provides endpoints for managing photos, including upload, retrieval, and deletion. The API automatically extracts EXIF metadata, generates multiple image sizes, and supports Apple Live Photos.

**Version**: 1.0.0  
**Protocol**: HTTP/HTTPS  
**Data Format**: JSON (except file uploads which use multipart/form-data)

## Base URL

### Development
```
http://localhost:3001/api
```

### Production
```
https://your-domain.com/api
```

All endpoints are relative to the base URL.

## Authentication

**Current Version**: No authentication required

**Future Versions**: Will support JWT-based authentication
- Bearer token in Authorization header
- Token obtained through login endpoint

## Common Headers

### Request Headers

```http
Content-Type: application/json
Accept: application/json
```

For file uploads:
```http
Content-Type: multipart/form-data
```

### Response Headers

```http
Content-Type: application/json; charset=utf-8
X-Powered-By: Express
Access-Control-Allow-Origin: *
```

## Response Format

### Success Response

All successful responses follow this structure:

```json
{
  "data": { ... },      // Single object or array of objects
  "meta": { ... }       // Optional metadata (pagination, etc.)
}
```

For list endpoints with pagination:

```json
{
  "data": [ ... ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

### Error Response

All error responses follow this structure:

```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Error type",
  "timestamp": "2025-11-17T10:00:00.000Z",
  "path": "/api/photos/upload"
}
```

## Error Handling

### HTTP Status Codes

| Code | Description | Common Causes |
|------|-------------|---------------|
| 200 | OK | Successful GET, DELETE |
| 201 | Created | Successful POST (creation) |
| 400 | Bad Request | Validation errors, invalid parameters |
| 404 | Not Found | Resource doesn't exist |
| 413 | Payload Too Large | File size exceeds limit |
| 415 | Unsupported Media Type | Invalid file format |
| 422 | Unprocessable Entity | Invalid data format |
| 500 | Internal Server Error | Server-side errors |

### Error Messages

#### Validation Error
```json
{
  "statusCode": 400,
  "message": [
    "page must be a positive number",
    "limit must not be greater than 100"
  ],
  "error": "Bad Request",
  "timestamp": "2025-11-17T10:00:00.000Z",
  "path": "/api/photos"
}
```

#### Not Found Error
```json
{
  "statusCode": 404,
  "message": "Photo with ID 'abc123' not found",
  "error": "Not Found",
  "timestamp": "2025-11-17T10:00:00.000Z",
  "path": "/api/photos/abc123"
}
```

#### File Upload Error
```json
{
  "statusCode": 413,
  "message": "File size exceeds maximum allowed size of 10MB",
  "error": "Payload Too Large",
  "timestamp": "2025-11-17T10:00:00.000Z",
  "path": "/api/photos/upload"
}
```

## Rate Limiting

**Current Version**: No rate limiting

**Future Versions**: Will implement rate limiting
- 100 requests per minute per IP
- 1000 requests per hour per IP
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Endpoints

## Photos

### Get Photos

Retrieve a paginated list of photos with optional sorting.

**Endpoint**: `GET /photos`

**Query Parameters**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | integer | No | 1 | Page number (min: 1) |
| `limit` | integer | No | 20 | Items per page (min: 1, max: 100) |
| `sortBy` | string | No | `createdAt` | Sort field (`createdAt` or `dateTaken`) |
| `order` | string | No | `DESC` | Sort order (`ASC` or `DESC`) |

**Example Request**:

```http
GET /api/photos?page=1&limit=20&sortBy=dateTaken&order=DESC
```

**Example Response** (200 OK):

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Beautiful Sunset at the Beach",
      "description": "A stunning sunset captured at Santa Monica Beach",
      "thumbnailUrl": "/uploads/thumbnails/550e8400-e29b-41d4-a716-446655440000.jpg",
      "mediumUrl": "/uploads/medium/550e8400-e29b-41d4-a716-446655440000.jpg",
      "largeUrl": "/uploads/large/550e8400-e29b-41d4-a716-446655440000.jpg",
      "originalUrl": "/uploads/originals/550e8400-e29b-41d4-a716-446655440000.jpg",
      "width": 4000,
      "height": 3000,
      "fileSize": 8388608,
      "mimeType": "image/jpeg",
      "isLivePhoto": false,
      "liveVideoUrl": null,
      "dateTaken": "2025-10-15T14:30:00.000Z",
      "createdAt": "2025-11-01T10:00:00.000Z",
      "updatedAt": "2025-11-01T10:00:00.000Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "title": "Mountain Landscape",
      "description": null,
      "thumbnailUrl": "/uploads/thumbnails/660e8400-e29b-41d4-a716-446655440001.jpg",
      "mediumUrl": "/uploads/medium/660e8400-e29b-41d4-a716-446655440001.jpg",
      "largeUrl": "/uploads/large/660e8400-e29b-41d4-a716-446655440001.jpg",
      "originalUrl": "/uploads/originals/660e8400-e29b-41d4-a716-446655440001.jpg",
      "width": 6000,
      "height": 4000,
      "fileSize": 12582912,
      "mimeType": "image/jpeg",
      "isLivePhoto": true,
      "liveVideoUrl": "/uploads/live-videos/660e8400-e29b-41d4-a716-446655440001.mov",
      "dateTaken": "2025-10-14T09:15:00.000Z",
      "createdAt": "2025-11-01T09:30:00.000Z",
      "updatedAt": "2025-11-01T09:30:00.000Z"
    }
  ],
  "meta": {
    "total": 156,
    "page": 1,
    "limit": 20,
    "totalPages": 8
  }
}
```

**Error Responses**:

- `400 Bad Request`: Invalid query parameters
  ```json
  {
    "statusCode": 400,
    "message": ["page must be a positive number"],
    "error": "Bad Request"
  }
  ```

---

### Get Photo by ID

Retrieve detailed information about a specific photo, including full EXIF metadata.

**Endpoint**: `GET /photos/:id`

**Path Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string (UUID) | Yes | Photo ID |

**Example Request**:

```http
GET /api/photos/550e8400-e29b-41d4-a716-446655440000
```

**Example Response** (200 OK):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Beautiful Sunset at the Beach",
  "description": "A stunning sunset captured at Santa Monica Beach",
  "originalUrl": "/uploads/originals/550e8400-e29b-41d4-a716-446655440000.jpg",
  "largeUrl": "/uploads/large/550e8400-e29b-41d4-a716-446655440000.jpg",
  "mediumUrl": "/uploads/medium/550e8400-e29b-41d4-a716-446655440000.jpg",
  "thumbnailUrl": "/uploads/thumbnails/550e8400-e29b-41d4-a716-446655440000.jpg",
  "width": 4000,
  "height": 3000,
  "fileSize": 8388608,
  "mimeType": "image/jpeg",
  "isLivePhoto": false,
  "liveVideoUrl": null,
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
      "dateTaken": "2025-10-15T14:30:00.000Z",
      "location": {
        "lat": 34.0195,
        "lng": -118.4912
      },
      "dimensions": {
        "width": 4000,
        "height": 3000
      },
      "fileSize": 8388608
    }
  },
  "createdAt": "2025-11-01T10:00:00.000Z",
  "updatedAt": "2025-11-01T10:00:00.000Z"
}
```

**Example Response for Live Photo** (200 OK):

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "title": "Mountain Landscape",
  "description": "Live photo of mountain scenery",
  "originalUrl": "/uploads/originals/660e8400-e29b-41d4-a716-446655440001.heic",
  "largeUrl": "/uploads/large/660e8400-e29b-41d4-a716-446655440001.jpg",
  "mediumUrl": "/uploads/medium/660e8400-e29b-41d4-a716-446655440001.jpg",
  "thumbnailUrl": "/uploads/thumbnails/660e8400-e29b-41d4-a716-446655440001.jpg",
  "width": 6000,
  "height": 4000,
  "fileSize": 12582912,
  "mimeType": "image/heic",
  "isLivePhoto": true,
  "liveVideoUrl": "/uploads/live-videos/660e8400-e29b-41d4-a716-446655440001.mov",
  "exif": {
    "camera": {
      "make": "Apple",
      "model": "iPhone 15 Pro",
      "lens": "iPhone 15 Pro back camera 6.86mm f/1.78"
    },
    "settings": {
      "aperture": "f/1.78",
      "shutterSpeed": "1/120",
      "iso": 64,
      "focalLength": "6.86mm"
    },
    "metadata": {
      "dateTaken": "2025-10-14T09:15:00.000Z",
      "location": {
        "lat": 46.8182,
        "lng": 8.2275
      },
      "dimensions": {
        "width": 6000,
        "height": 4000
      },
      "fileSize": 12582912
    }
  },
  "createdAt": "2025-11-01T09:30:00.000Z",
  "updatedAt": "2025-11-01T09:30:00.000Z"
}
```

**Error Responses**:

- `404 Not Found`: Photo doesn't exist
  ```json
  {
    "statusCode": 404,
    "message": "Photo with ID '550e8400-e29b-41d4-a716-446655440000' not found",
    "error": "Not Found"
  }
  ```

---

### Upload Photo

Upload a single photo with optional metadata. The API will automatically:
- Extract EXIF data
- Generate multiple image sizes (thumbnail, medium, large)
- Detect and extract live photo video component (if applicable)

**Endpoint**: `POST /photos/upload`

**Content-Type**: `multipart/form-data`

**Form Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | file | Yes | Image file (JPEG, PNG, HEIC, HEIF) |
| `title` | string | No | Photo title (auto-generated from filename if not provided) |
| `description` | string | No | Photo description |

**File Constraints**:
- **Max Size**: 10MB (configurable)
- **Allowed Types**: `image/jpeg`, `image/png`, `image/heic`, `image/heif`
- **Allowed Extensions**: `.jpg`, `.jpeg`, `.png`, `.heic`, `.heif`

**Example Request** (using curl):

```bash
curl -X POST http://localhost:3001/api/photos/upload \
  -F "file=@/path/to/photo.jpg" \
  -F "title=Beautiful Sunset" \
  -F "description=A stunning sunset at the beach"
```

**Example Request** (using JavaScript Fetch):

```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);
formData.append('title', 'Beautiful Sunset');
formData.append('description', 'A stunning sunset at the beach');

const response = await fetch('http://localhost:3001/api/photos/upload', {
  method: 'POST',
  body: formData
});

const data = await response.json();
```

**Example Response** (201 Created):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Beautiful Sunset",
  "description": "A stunning sunset at the beach",
  "thumbnailUrl": "/uploads/thumbnails/550e8400-e29b-41d4-a716-446655440000.jpg",
  "mediumUrl": "/uploads/medium/550e8400-e29b-41d4-a716-446655440000.jpg",
  "largeUrl": "/uploads/large/550e8400-e29b-41d4-a716-446655440000.jpg",
  "originalUrl": "/uploads/originals/550e8400-e29b-41d4-a716-446655440000.jpg",
  "isLivePhoto": false,
  "message": "Photo uploaded successfully"
}
```

**Error Responses**:

- `400 Bad Request`: No file provided
  ```json
  {
    "statusCode": 400,
    "message": "No file uploaded",
    "error": "Bad Request"
  }
  ```

- `413 Payload Too Large`: File size exceeds limit
  ```json
  {
    "statusCode": 413,
    "message": "File size exceeds maximum allowed size of 10MB",
    "error": "Payload Too Large"
  }
  ```

- `415 Unsupported Media Type`: Invalid file type
  ```json
  {
    "statusCode": 415,
    "message": "File type 'image/gif' is not supported. Allowed types: image/jpeg, image/png, image/heic, image/heif",
    "error": "Unsupported Media Type"
  }
  ```

---

### Upload Multiple Photos

Upload multiple photos in a single request. Each photo will be processed independently.

**Endpoint**: `POST /photos/upload/batch`

**Content-Type**: `multipart/form-data`

**Form Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `files` | file[] | Yes | Array of image files |

**File Constraints**: Same as single upload

**Example Request** (using curl):

```bash
curl -X POST http://localhost:3001/api/photos/upload/batch \
  -F "files=@/path/to/photo1.jpg" \
  -F "files=@/path/to/photo2.jpg" \
  -F "files=@/path/to/photo3.jpg"
```

**Example Request** (using JavaScript Fetch):

```javascript
const formData = new FormData();
for (const file of fileInput.files) {
  formData.append('files', file);
}

const response = await fetch('http://localhost:3001/api/photos/upload/batch', {
  method: 'POST',
  body: formData
});

const data = await response.json();
```

**Example Response** (201 Created):

```json
{
  "uploaded": 3,
  "photos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "photo1",
      "thumbnailUrl": "/uploads/thumbnails/550e8400-e29b-41d4-a716-446655440000.jpg",
      "isLivePhoto": false
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "title": "photo2",
      "thumbnailUrl": "/uploads/thumbnails/660e8400-e29b-41d4-a716-446655440001.jpg",
      "isLivePhoto": true
    },
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "title": "photo3",
      "thumbnailUrl": "/uploads/thumbnails/770e8400-e29b-41d4-a716-446655440002.jpg",
      "isLivePhoto": false
    }
  ],
  "message": "3 photos uploaded successfully"
}
```

**Error Responses**:

- `400 Bad Request`: No files provided
  ```json
  {
    "statusCode": 400,
    "message": "No files uploaded",
    "error": "Bad Request"
  }
  ```

---

### Delete Photo

Delete a photo and all its associated files (original, thumbnails, and live video if applicable).

**Endpoint**: `DELETE /photos/:id`

**Path Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string (UUID) | Yes | Photo ID |

**Example Request**:

```http
DELETE /api/photos/550e8400-e29b-41d4-a716-446655440000
```

**Example Request** (using curl):

```bash
curl -X DELETE http://localhost:3001/api/photos/550e8400-e29b-41d4-a716-446655440000
```

**Example Response** (200 OK):

```json
{
  "message": "Photo deleted successfully",
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Error Responses**:

- `404 Not Found`: Photo doesn't exist
  ```json
  {
    "statusCode": 404,
    "message": "Photo with ID '550e8400-e29b-41d4-a716-446655440000' not found",
    "error": "Not Found"
  }
  ```

---

## Data Models

### Photo Object

```typescript
{
  id: string;                    // UUID
  title: string;                 // Photo title
  description?: string;          // Optional description
  originalUrl: string;           // Original file URL
  largeUrl: string;             // Large size URL (2400px)
  mediumUrl: string;            // Medium size URL (1200px)
  thumbnailUrl: string;         // Thumbnail URL (400px)
  width: number;                // Image width in pixels
  height: number;               // Image height in pixels
  fileSize: number;             // File size in bytes
  mimeType: string;             // MIME type (e.g., "image/jpeg")
  isLivePhoto: boolean;         // Whether this is a live photo
  liveVideoUrl?: string;        // Live video URL (if applicable)
  dateTaken?: Date;             // When photo was taken (from EXIF)
  createdAt: Date;              // When uploaded to server
  updatedAt: Date;              // Last update timestamp
}
```

### Photo with EXIF Object

Extends Photo Object with additional EXIF data:

```typescript
{
  ...Photo,
  exif: {
    camera?: {
      make: string;             // Camera manufacturer (e.g., "FUJIFILM")
      model: string;            // Camera model (e.g., "X-T5")
      lens?: string;            // Lens model (e.g., "XF50mmF1.4 R LM WR")
    },
    settings?: {
      aperture?: string;        // Aperture value (e.g., "f/1.4")
      shutterSpeed?: string;    // Shutter speed (e.g., "1/250")
      iso?: number;             // ISO value (e.g., 200)
      focalLength?: string;     // Focal length (e.g., "50mm")
    },
    metadata?: {
      dateTaken?: Date;         // Date and time photo was taken
      location?: {
        lat: number;            // Latitude
        lng: number;            // Longitude
      },
      dimensions: {
        width: number;          // Image width
        height: number;         // Image height
      },
      fileSize: number;         // File size in bytes
    }
  }
}
```

### Paginated Response

```typescript
{
  data: Photo[];                // Array of photo objects
  meta: {
    total: number;              // Total number of photos
    page: number;               // Current page number
    limit: number;              // Items per page
    totalPages: number;         // Total number of pages
  }
}
```

---

## Examples

### Complete Upload and Retrieve Flow

```javascript
// 1. Upload a photo
const uploadFormData = new FormData();
uploadFormData.append('file', fileInput.files[0]);
uploadFormData.append('title', 'My Vacation Photo');
uploadFormData.append('description', 'Beautiful beach in Hawaii');

const uploadResponse = await fetch('http://localhost:3001/api/photos/upload', {
  method: 'POST',
  body: uploadFormData
});

const uploadData = await uploadResponse.json();
console.log('Uploaded photo ID:', uploadData.id);

// 2. Get photo details with EXIF
const detailResponse = await fetch(`http://localhost:3001/api/photos/${uploadData.id}`);
const photoDetail = await detailResponse.json();
console.log('Camera:', photoDetail.exif.camera.make, photoDetail.exif.camera.model);
console.log('Settings:', photoDetail.exif.settings);

// 3. Get all photos (paginated)
const listResponse = await fetch('http://localhost:3001/api/photos?page=1&limit=20');
const photoList = await listResponse.json();
console.log('Total photos:', photoList.meta.total);
console.log('Photos on this page:', photoList.data.length);

// 4. Delete the photo
const deleteResponse = await fetch(`http://localhost:3001/api/photos/${uploadData.id}`, {
  method: 'DELETE'
});
const deleteData = await deleteResponse.json();
console.log(deleteData.message);
```

### Error Handling Example

```javascript
async function uploadPhoto(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('http://localhost:3001/api/photos/upload', {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      const error = await response.json();
      
      switch (response.status) {
        case 400:
          console.error('Validation error:', error.message);
          break;
        case 413:
          console.error('File too large:', error.message);
          break;
        case 415:
          console.error('Unsupported file type:', error.message);
          break;
        default:
          console.error('Upload failed:', error.message);
      }
      
      throw new Error(error.message);
    }
    
    const data = await response.json();
    return data;
    
  } catch (error) {
    console.error('Network error:', error);
    throw error;
  }
}
```

### Pagination Example

```javascript
async function getAllPhotos() {
  const allPhotos = [];
  let page = 1;
  let hasMore = true;
  
  while (hasMore) {
    const response = await fetch(
      `http://localhost:3001/api/photos?page=${page}&limit=50`
    );
    const data = await response.json();
    
    allPhotos.push(...data.data);
    
    hasMore = page < data.meta.totalPages;
    page++;
  }
  
  return allPhotos;
}
```

---

## Changelog

### Version 1.0.0 (2025-11-17)
- Initial API release
- Photo upload (single and batch)
- Photo retrieval with pagination
- Photo deletion
- EXIF metadata extraction
- Live photo support
- Multiple image size generation

---

## Support

For issues, questions, or feature requests, please contact the development team or open an issue in the project repository.

**API Version**: 1.0.0  
**Last Updated**: November 17, 2025
