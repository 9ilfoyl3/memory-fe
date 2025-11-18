/**
 * Simple script to test the backend API
 * Run with: node test-api.js
 */

const http = require('http');

function testGetPhotos() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: '/api/photos?page=1&limit=20&sortBy=createdAt&order=DESC',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    console.log('Testing GET /api/photos...');
    console.log(`URL: http://${options.hostname}:${options.port}${options.path}`);

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log(`Status Code: ${res.statusCode}`);
        console.log('Response Headers:', res.headers);
        
        try {
          const json = JSON.parse(data);
          console.log('Response Data:', JSON.stringify(json, null, 2));
          resolve(json);
        } catch (error) {
          console.error('Failed to parse JSON:', error);
          console.log('Raw Response:', data);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      console.error('Request Error:', error);
      reject(error);
    });

    req.end();
  });
}

// Run the test
testGetPhotos()
  .then(() => {
    console.log('\n✅ Test completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  });
