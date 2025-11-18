import * as OSS from 'ali-oss';
import { getOSSConfig } from '../src/config/oss.config';

/**
 * Test script to verify OSS configuration and connectivity
 */
async function testOSSConnection() {
  console.log('Testing OSS connection...\n');

  try {
    // Get OSS configuration
    const config = getOSSConfig();
    console.log('✓ OSS configuration loaded successfully');
    console.log(`  Region: ${config.region}`);
    console.log(`  Bucket: ${config.bucket}`);
    console.log(`  Access Key ID: ${config.accessKeyId.substring(0, 8)}...`);
    console.log();

    // Initialize OSS client
    const client = new OSS(config);
    console.log('✓ OSS client initialized');
    console.log();

    // Test bucket access
    console.log('Testing bucket access...');
    const result = await client.listV2({
      'max-keys': 1,
    });
    console.log('✓ Successfully connected to OSS bucket');
    console.log(
      `  Bucket contains ${result.objects?.length || 0} objects (showing first 1)`,
    );
    console.log();

    // Test upload (small test file)
    console.log('Testing file upload...');
    const testContent = Buffer.from(
      'OSS integration test - ' + new Date().toISOString(),
    );
    const testPath = 'test/oss-integration-test.txt';

    const uploadResult = await client.put(testPath, testContent);
    console.log('✓ Successfully uploaded test file');
    console.log(`  URL: ${uploadResult.url}`);
    console.log();

    // Test file deletion
    console.log('Testing file deletion...');
    await client.delete(testPath);
    console.log('✓ Successfully deleted test file');
    console.log();

    console.log('✅ All OSS tests passed!');
    console.log('\nOSS integration is working correctly.');
    console.log('You can now upload photos and they will be stored in OSS.');
  } catch (error) {
    console.error('❌ OSS test failed:');
    console.error(error.message);
    console.error();

    if (error.message.includes('OSS configuration is incomplete')) {
      console.error('Please configure OSS environment variables in .env file:');
      console.error('  OSS_REGION=oss-cn-shanghai');
      console.error('  OSS_ACCESS_KEY_ID=your_access_key_id');
      console.error('  OSS_ACCESS_KEY_SECRET=your_access_key_secret');
      console.error('  OSS_BUCKET=your_bucket_name');
    } else if (error.code === 'InvalidAccessKeyId') {
      console.error(
        'Invalid Access Key ID. Please check your OSS_ACCESS_KEY_ID.',
      );
    } else if (error.code === 'SignatureDoesNotMatch') {
      console.error(
        'Invalid Access Key Secret. Please check your OSS_ACCESS_KEY_SECRET.',
      );
    } else if (error.code === 'NoSuchBucket') {
      console.error('Bucket not found. Please check your OSS_BUCKET name.');
    }

    process.exit(1);
  }
}

// Run the test
testOSSConnection();
