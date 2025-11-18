# E2E Tests with Playwright

This directory contains end-to-end tests for the Photo Gallery application using Playwright.

## Test Files

- **gallery.spec.ts** - Tests for the gallery page waterfall layout
  - Gallery info display
  - Photo grid rendering
  - Infinite scroll functionality
  - Loading states

- **photo-detail.spec.ts** - Tests for the photo detail page
  - Navigation to detail page
  - Large photo display
  - EXIF panel display
  - Thumbnail strip navigation
  - Keyboard navigation (arrow keys, Escape)
  - Close button functionality

- **transitions.spec.ts** - Tests for page transition animations
  - Photo expansion animation from gallery to detail
  - Photo collapse animation from detail to gallery
  - Smooth animation during navigation
  - Rapid navigation handling
  - Layout preservation during transitions

- **live-photo.spec.ts** - Tests for live photo playback
  - Live photo indicator display
  - Live photo player visibility
  - Play/pause functionality
  - Video looping
  - Static image display when not playing

## Prerequisites

Before running the tests, ensure:

1. Both frontend and backend servers are running, OR
2. Let Playwright start them automatically (configured in playwright.config.ts)

## Running Tests

### Run all tests
```bash
npm run test:e2e
```

### Run tests in UI mode (interactive)
```bash
npm run test:e2e:ui
```

### Run tests in headed mode (see browser)
```bash
npm run test:e2e:headed
```

### Run tests in debug mode
```bash
npm run test:e2e:debug
```

### View test report
```bash
npm run test:e2e:report
```

### Run specific test file
```bash
npx playwright test tests/e2e/gallery.spec.ts
```

### Run tests matching a pattern
```bash
npx playwright test --grep "waterfall"
```

## Test Data Requirements

The tests expect:
- At least one photo in the database
- Some photos should be live photos (for live photo tests)
- Photos should have EXIF data (for EXIF panel tests)

## Configuration

The Playwright configuration is in `playwright.config.ts` at the root level.

Key settings:
- **Base URL**: http://localhost:3000
- **Web Servers**: Automatically starts frontend (port 3000) and backend (port 3001)
- **Browser**: Chromium (can be extended to Firefox and WebKit)
- **Screenshots**: Taken on failure
- **Traces**: Recorded on first retry

## Test IDs

Components use `data-testid` attributes for reliable test selection:

- `gallery-info` - Gallery information card
- `waterfall-grid` - Photo grid container
- `photo-card` - Individual photo cards
- `live-photo-indicator` - Live photo icon
- `photo-viewer` - Photo detail viewer
- `exif-panel` - EXIF information panel
- `thumbnail-strip` - Thumbnail navigation strip
- `thumbnail-item` - Individual thumbnails
- `close-button` - Close detail page button
- `live-photo-player` - Live photo video player
- `live-photo-video` - Video element
- `live-photo-play-button` - Play/pause button
- `loading-skeleton` - Loading skeleton screens
- `spinner` - Loading spinner

## CI/CD Integration

The tests are configured to run in CI environments with:
- Retries enabled (2 retries)
- Single worker for stability
- No server reuse (starts fresh servers)

## Troubleshooting

### Tests fail to start
- Ensure ports 3000 and 3001 are available
- Check that dependencies are installed: `npm install`

### Tests timeout
- Increase timeout in playwright.config.ts
- Check server startup logs

### Flaky tests
- Tests use proper wait strategies (waitForSelector, waitForURL)
- Animations are accounted for with appropriate waits

## Writing New Tests

When adding new tests:

1. Add `data-testid` attributes to components
2. Use Playwright's auto-waiting features
3. Follow the existing test structure
4. Test user interactions, not implementation details
5. Keep tests focused and independent

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Debugging Tests](https://playwright.dev/docs/debug)
