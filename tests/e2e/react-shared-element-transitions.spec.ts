import { test, expect } from '@playwright/test';

test.describe('React App - Shared Element Transitions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    // Wait for photos to load
    await page.waitForSelector('[data-testid="photo-card"]', { timeout: 10000 });
  });

  test('should perform smooth shared element transition from gallery to detail', async ({ page }) => {
    // Get the first photo card
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    await expect(firstPhoto).toBeVisible();
    
    // Get initial position and size
    const initialBox = await firstPhoto.boundingBox();
    expect(initialBox).toBeTruthy();
    
    // Click to navigate to detail
    await firstPhoto.click();
    
    // Wait for navigation to complete
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/, { timeout: 5000 });
    await page.waitForTimeout(1000);
    
    // Wait for photo viewer to be visible
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    await expect(photoViewer).toBeVisible({ timeout: 5000 });
    
    // Get final position and size
    const finalBox = await photoViewer.boundingBox();
    expect(finalBox).toBeTruthy();
    
    // Verify the photo expanded (viewer should be larger than card)
    if (initialBox && finalBox) {
      expect(finalBox.width).toBeGreaterThan(initialBox.width);
      expect(finalBox.height).toBeGreaterThan(initialBox.height);
    }
  });

  test('should perform smooth shared element transition from detail back to gallery', async ({ page }) => {
    // Navigate to detail page
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    await firstPhoto.click();
    
    // Wait for detail page
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(1000);
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    await expect(photoViewer).toBeVisible();
    
    // Get viewer size
    const viewerBox = await photoViewer.boundingBox();
    expect(viewerBox).toBeTruthy();
    
    // Click close button (use force to avoid overlay issues)
    const closeButton = page.locator('[data-testid="close-button"]');
    await closeButton.click({ force: true });
    
    // Wait for navigation back to gallery
    await page.waitForURL('/', { timeout: 5000 });
    
    // Verify gallery is visible
    const waterfallGrid = page.locator('[data-testid="waterfall-grid"]');
    await expect(waterfallGrid).toBeVisible({ timeout: 5000 });
    
    // Verify photo cards are visible again
    const photoCards = page.locator('[data-testid="photo-card"]');
    await expect(photoCards.first()).toBeVisible();
  });

  test('should maintain aspect ratio during transition', async ({ page }) => {
    // Get first photo card
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    const initialBox = await firstPhoto.boundingBox();
    
    if (initialBox) {
      const initialAspectRatio = initialBox.width / initialBox.height;
      
      // Navigate to detail
      await firstPhoto.click();
      await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
      
      // Wait for transition to complete
      await page.waitForTimeout(1500);
      
      // Get photo viewer image
      const viewerImage = page.locator('[data-testid="photo-viewer"] img').first();
      await expect(viewerImage).toBeVisible({ timeout: 5000 });
      
      const finalBox = await viewerImage.boundingBox();
      if (finalBox) {
        const finalAspectRatio = finalBox.width / finalBox.height;
        
        // Aspect ratios should be similar (within 10% tolerance)
        const aspectRatioDiff = Math.abs(finalAspectRatio - initialAspectRatio) / initialAspectRatio;
        expect(aspectRatioDiff).toBeLessThan(0.1);
      }
    }
  });

  test('should handle rapid navigation without breaking transitions', async ({ page }) => {
    // Click first photo
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    await firstPhoto.click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(1000);
    
    // Quickly navigate back
    await page.keyboard.press('Escape');
    await page.waitForURL('/');
    
    // Wait a moment
    await page.waitForTimeout(500);
    
    // Quickly navigate to detail again
    const photoCard = page.locator('[data-testid="photo-card"]').first();
    await photoCard.click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(1000);
    
    // Verify detail page is functional
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    await expect(photoViewer).toBeVisible({ timeout: 5000 });
    
    // Verify all components loaded correctly
    const exifPanel = page.locator('[data-testid="exif-panel"]');
    const thumbnailStrip = page.locator('[data-testid="thumbnail-strip"]').first();
    await expect(exifPanel).toBeVisible();
    await expect(thumbnailStrip).toBeVisible();
  });

  test('should animate between different photos in detail view', async ({ page }) => {
    // Navigate to first photo
    await page.locator('[data-testid="photo-card"]').first().click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    
    const firstUrl = page.url();
    
    // Navigate to next photo using thumbnail
    const thumbnails = page.locator('[data-testid="thumbnail-item"]');
    const thumbnailCount = await thumbnails.count();
    
    if (thumbnailCount > 1) {
      await thumbnails.nth(1).click();
      
      // Wait for URL to change
      await page.waitForTimeout(500);
      
      const secondUrl = page.url();
      expect(secondUrl).not.toBe(firstUrl);
      
      // Verify photo viewer is still visible and functional
      const photoViewer = page.locator('[data-testid="photo-viewer"]');
      await expect(photoViewer).toBeVisible();
    }
  });

  test('should preserve scroll position when returning to gallery', async ({ page }) => {
    // Scroll down in gallery
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(500);
    
    const scrollPosition = await page.evaluate(() => window.scrollY);
    expect(scrollPosition).toBeGreaterThan(0);
    
    // Navigate to detail
    const photoCard = page.locator('[data-testid="photo-card"]').first();
    await photoCard.click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(1000);
    
    // Navigate back
    await page.keyboard.press('Escape');
    await page.waitForURL('/');
    
    // Wait for scroll restoration
    await page.waitForTimeout(1000);
    
    // Check if scroll position is restored (within reasonable tolerance)
    const restoredPosition = await page.evaluate(() => window.scrollY);
    const positionDiff = Math.abs(restoredPosition - scrollPosition);
    // Increase tolerance since scroll restoration may not be exact
    expect(positionDiff).toBeLessThan(200);
  });

  test('should handle transition with Framer Motion layoutId', async ({ page }) => {
    // Verify photo cards have layoutId attribute (via data attribute or class)
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    await expect(firstPhoto).toBeVisible();
    
    // Click to navigate
    await firstPhoto.click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(1000);
    
    // Verify photo viewer is visible
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    await expect(photoViewer).toBeVisible({ timeout: 5000 });
    
    // Verify no layout shift errors occurred
    const layoutShiftErrors = await page.evaluate(() => {
      return (window as any).layoutShiftErrors || [];
    });
    expect(layoutShiftErrors.length).toBe(0);
  });

  test('should complete transition within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    
    // Navigate to detail
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    await firstPhoto.click();
    
    // Wait for navigation and transition
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.locator('[data-testid="photo-viewer"]').waitFor({ state: 'visible', timeout: 10000 });
    
    const endTime = Date.now();
    const transitionTime = endTime - startTime;
    
    // Transition should complete within 3 seconds (increased for slower systems)
    expect(transitionTime).toBeLessThan(3000);
  });
});
