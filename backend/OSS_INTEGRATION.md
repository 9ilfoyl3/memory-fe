# Alibaba Cloud OSS Integration

This document describes the OSS (Object Storage Service) integration for the Photo Gallery application.

## Overview

The application now supports storing photos in Alibaba Cloud OSS instead of the local file system. This provides:

- **Scalability**: Store unlimited photos without worrying about local disk space
- **Performance**: Leverage OSS's CDN capabilities for faster image delivery
- **Reliability**: Automatic redundancy and backup
- **Cost-effective**: Pay only for what you use

## Configuration

### Environment Variables

Add the following environment variables to your `.env` file:

```env
# Alibaba Cloud OSS Configuration
OSS_REGION=oss-cn-shanghai
OSS_ACCESS_KEY_ID=your_access_key_id
OSS_ACCESS_KEY_SECRET=your_access_key_secret
OSS_BUCKET=your_bucket_name
```

### Getting OSS Credentials

1. Log in to [Alibaba Cloud Console](https://www.aliyun.com/)
2. Navigate to OSS service
3. Create a bucket or use an existing one
4. Go to AccessKey Management to create access credentials
5. Copy the Access Key ID and Access Key Secret

### Bucket Configuration

Recommended bucket settings:

- **Region**: Choose the region closest to your users (e.g., `oss-cn-shanghai`)
- **Storage Class**: Standard (for frequently accessed photos)
- **Access Control**: Private (photos will be accessed via public URLs)
- **Versioning**: Optional (recommended for production)

## Storage Structure

Photos are organized in OSS with the following directory structure:

```
bucket-name/
├── originals/          # Original uploaded images
├── thumbnails/         # 400px width thumbnails
├── medium/             # 1200px width images
├── large/              # 2400px width images
└── live-videos/        # Extracted Live Photo videos
```

## How It Works

### Automatic Fallback

The application automatically detects whether OSS is configured:

- **OSS configured**: All photos are uploaded to OSS
- **OSS not configured**: Falls back to local file system storage

This allows for seamless development without requiring OSS credentials.

### Upload Process

When a photo is uploaded:

1. The original image is received as a buffer
2. Multiple sizes are generated using Sharp (thumbnail, medium, large)
3. All sizes are uploaded to OSS in parallel
4. EXIF data is parsed from the buffer (no temporary files needed)
5. Photo metadata is saved to the database with OSS paths

### URL Generation

- **OSS**: Public URLs are generated using the format:
  ```
  https://{bucket}.{region}.aliyuncs.com/{path}
  ```

- **Local**: Relative URLs are used:
  ```
  /uploads/{path}
  ```

### Deletion

When a photo is deleted:

1. The database record is removed
2. All associated files are deleted from OSS (original, thumbnail, medium, large, live video)

## Testing

### Test OSS Connection

Run the OSS test script to verify your configuration:

```bash
npm run oss:test
```

This will:
- Verify OSS credentials
- Test bucket access
- Upload a test file
- Delete the test file

### Expected Output

```
Testing OSS connection...

✓ OSS configuration loaded successfully
  Region: oss-cn-shanghai
  Bucket: your-bucket-name
  Access Key ID: LTAI5t...

✓ OSS client initialized

Testing bucket access...
✓ Successfully connected to OSS bucket
  Bucket contains 0 objects (showing first 1)

Testing file upload...
✓ Successfully uploaded test file
  URL: https://your-bucket.oss-cn-shanghai.aliyuncs.com/test/oss-integration-test.txt

Testing file deletion...
✓ Successfully deleted test file

✅ All OSS tests passed!

OSS integration is working correctly.
You can now upload photos and they will be stored in OSS.
```

## API Changes

### Photo Upload Response

The API response now includes OSS URLs when OSS is enabled:

```json
{
  "id": "uuid",
  "title": "Photo Title",
  "thumbnailUrl": "https://bucket.oss-cn-shanghai.aliyuncs.com/thumbnails/photo.jpg",
  "mediumUrl": "https://bucket.oss-cn-shanghai.aliyuncs.com/medium/photo.jpg",
  "largeUrl": "https://bucket.oss-cn-shanghai.aliyuncs.com/large/photo.jpg",
  "originalUrl": "https://bucket.oss-cn-shanghai.aliyuncs.com/originals/photo.jpg"
}
```

### Backward Compatibility

The API remains fully compatible with local storage. When OSS is not configured, local file paths are returned:

```json
{
  "thumbnailUrl": "/uploads/thumbnails/photo.jpg",
  "mediumUrl": "/uploads/medium/photo.jpg"
}
```

## Performance Considerations

### CDN Integration

OSS provides built-in CDN capabilities. To enable:

1. Go to OSS Console
2. Select your bucket
3. Enable CDN acceleration
4. Configure CDN domain

### Image Processing

All image processing (resizing, format conversion) is done on the server before uploading to OSS. This ensures:

- Consistent image quality
- Reduced storage costs (only necessary sizes are stored)
- Faster client-side loading

### Parallel Uploads

Multiple image sizes are uploaded to OSS in parallel using `Promise.all()`, reducing total upload time.

## Security

### Access Control

- Bucket should be set to **Private**
- Photos are accessed via public URLs generated by the application
- Access keys should be kept secure and never committed to version control

### Environment Variables

Always use environment variables for sensitive credentials:

```env
# ✅ Good - Using environment variables
OSS_ACCESS_KEY_ID=${OSS_ACCESS_KEY_ID}

# ❌ Bad - Hardcoded credentials
OSS_ACCESS_KEY_ID=LTAI5t...
```

### Bucket Policies

Consider setting up bucket policies to:

- Restrict access by IP address
- Enable HTTPS-only access
- Set up CORS rules for frontend access

## Troubleshooting

### Common Issues

#### "OSS configuration is incomplete"

**Cause**: Missing environment variables

**Solution**: Ensure all required OSS environment variables are set in `.env`:
- `OSS_REGION`
- `OSS_ACCESS_KEY_ID`
- `OSS_ACCESS_KEY_SECRET`
- `OSS_BUCKET`

#### "InvalidAccessKeyId"

**Cause**: Incorrect Access Key ID

**Solution**: Verify your Access Key ID in Alibaba Cloud Console

#### "SignatureDoesNotMatch"

**Cause**: Incorrect Access Key Secret

**Solution**: Verify your Access Key Secret in Alibaba Cloud Console

#### "NoSuchBucket"

**Cause**: Bucket doesn't exist or wrong bucket name

**Solution**: 
- Check bucket name spelling
- Verify bucket exists in the specified region
- Ensure bucket is in the same region as specified in `OSS_REGION`

### Debug Mode

Enable debug logging by setting the log level in OSS config:

```typescript
const client = new OSS({
  ...config,
  // Add debug logging
  timeout: 60000,
});
```

## Migration from Local Storage

If you have existing photos in local storage and want to migrate to OSS:

1. **Backup**: Create a backup of your local `uploads/` directory
2. **Upload**: Use the OSS console or CLI to upload existing files
3. **Update Database**: Update photo paths in the database to use OSS paths
4. **Verify**: Test that all photos are accessible via OSS URLs
5. **Cleanup**: Remove local files after verification

## Cost Estimation

OSS pricing depends on:

- **Storage**: ~$0.02 per GB per month
- **Traffic**: ~$0.08 per GB for outbound traffic
- **Requests**: ~$0.01 per 10,000 requests

Example for 1000 photos (average 5MB each):

- Storage: 5GB × $0.02 = $0.10/month
- Traffic: 50GB × $0.08 = $4.00/month (assuming 10 views per photo)
- Requests: 10,000 × $0.01 = $0.10/month

**Total**: ~$4.20/month

## Additional Resources

- [Alibaba Cloud OSS Documentation](https://www.alibabacloud.com/help/en/oss/)
- [OSS Node.js SDK](https://github.com/ali-sdk/ali-oss)
- [OSS Best Practices](https://www.alibabacloud.com/help/en/oss/user-guide/best-practices)
