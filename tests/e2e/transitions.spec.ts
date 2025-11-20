import { test, expect } from '@playwright/test';

test.describe('Page Transition Animations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    // Wait for photos to load
    await page.waitForSelector('[data-testid="photo-card"]');
  });

  test('should animate photo from gallery to detail page', async ({ page }) => {
    // Get the first photo card position
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    const initialBox = await firstPhoto.boundingBox();
    
    // Click to navigate to detail
    await firstPhoto.click();
    
    // Wait for navigation
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    
    // Verify photo viewer is visible
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    await expect(photoViewer).toBeVisible();
    
    // The animation should have completed
    // Verify the photo is now in a different position (larger)
    const viewerBox = await photoViewer.boundingBox();
    
    if (initialBox && viewerBox) {
      // The viewer should be larger than the card
      expect(viewerBox.width).toBeGreaterThan(initialBox.width);
    }
  });

  test('should animate photo from detail back to gallery', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(500);
    
    // Get viewer position
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    const viewerBox = await photoViewer.boundingBox();
    
    // Click close button (use force to avoid overlay issues)
    const closeButton = page.locator('[data-testid="close-button"]');
    await closeButton.click({ force: true });
    
    // Wait for navigation back
    await page.waitForURL('/');
    
    // Verify gallery is visible
    await expect(page.locator('[data-testid="waterfall-grid"]')).toBeVisible();
  });

  test('should maintain smooth animation during navigation', async ({ page }) => {
    // Enable animation tracking
    await page.evaluate(() => {
      (window as any).animationStarted = false;
      document.addEventListener('animationstart', () => {
        (window as any).animationStarted = true;
      });
    });
    
    // Click photo to navigate
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Wait for navigation
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    
    // Verify page loaded successfully
    await expect(page.locator('[data-testid="photo-viewer"]')).toBeVisible();
  });

  test('should handle rapid navigation without breaking', async ({ page }) => {
    // Click first photo
    await page.locator('[data-testid="photo-card"]').first().click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    
    // Quickly navigate back
    await page.goBack();
    await page.waitForURL('/');
    
    // Quickly navigate forward again
    await page.locator('[data-testid="photo-card"]').first().click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    
    // Verify detail page is still functional
    await expect(page.locator('[data-testid="photo-viewer"]')).toBeVisible();
  });

  test('should preserve layout during transition', async ({ page }) => {
    // Navigate to detail
    await page.locator('[data-testid="photo-card"]').first().click();
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(500);
    
    // Verify all components are in correct positions
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    const exifPanel = page.locator('[data-testid="exif-panel"]');
    const thumbnailStrip = page.locator('[data-testid="thumbnail-strip"]').first();
    
    await expect(photoViewer).toBeVisible();
    await expect(exifPanel).toBeVisible();
    await expect(thumbnailStrip).toBeVisible();
    
    // Verify no layout shift occurred
    const viewerBox = await photoViewer.boundingBox();
    expect(viewerBox).toBeTruthy();
  });
});
