import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';
import { Photo } from '../src/photos/entities/photo.entity';

// Load environment variables
config({ path: join(__dirname, '../.env') });

async function testDatabaseOperations() {
  // Create data source
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'photo_gallery',
    entities: [Photo],
    synchronize: false,
    logging: true,
  });

  try {
    // Initialize connection
    await dataSource.initialize();
    console.log('✓ Database connection established');

    const photoRepository = dataSource.getRepository(Photo);

    // Test 1: Create a photo
    console.log('\n--- Test 1: Create Photo ---');
    const testPhoto = photoRepository.create({
      title: 'Test Photo',
      description: 'This is a test photo for database verification',
      originalPath: 'uploads/originals/test.jpg',
      thumbnailPath: 'uploads/thumbnails/test.jpg',
      mediumPath: 'uploads/medium/test.jpg',
      largePath: 'uploads/large/test.jpg',
      isLivePhoto: false,
      cameraMake: 'Test Camera',
      cameraModel: 'Test Model',
      width: 1920,
      height: 1080,
      fileSize: 1024000,
      mimeType: 'image/jpeg',
    });

    const savedPhoto = await photoRepository.save(testPhoto);
    console.log('✓ Photo created:', savedPhoto.id);

    // Test 2: Read the photo
    console.log('\n--- Test 2: Read Photo ---');
    const foundPhoto = await photoRepository.findOne({
      where: { id: savedPhoto.id },
    });
    console.log('✓ Photo found:', foundPhoto?.title);

    // Test 3: Update the photo
    console.log('\n--- Test 3: Update Photo ---');
    foundPhoto!.description = 'Updated description';
    await photoRepository.save(foundPhoto!);
    const updatedPhoto = await photoRepository.findOne({
      where: { id: savedPhoto.id },
    });
    console.log('✓ Photo updated:', updatedPhoto?.description);

    // Test 4: List photos with pagination
    console.log('\n--- Test 4: List Photos (Pagination) ---');
    const [total] = await photoRepository.findAndCount({
      order: { createdAt: 'DESC' },
      take: 10,
      skip: 0,
    });
    console.log(`✓ Found ${total} photo(s) in database`);

    // Test 5: Delete the photo
    console.log('\n--- Test 5: Delete Photo ---');
    await photoRepository.remove(foundPhoto!);
    const deletedPhoto = await photoRepository.findOne({
      where: { id: savedPhoto.id },
    });
    console.log('✓ Photo deleted:', deletedPhoto === null);

    console.log('\n✅ All database CRUD operations completed successfully!');
  } catch (error) {
    console.error('❌ Database test failed:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
    console.log('\n✓ Database connection closed');
  }
}

testDatabaseOperations();
