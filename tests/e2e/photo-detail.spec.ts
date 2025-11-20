import { test, expect } from '@playwright/test';

test.describe('Photo Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    // Wait for photos to load
    await page.waitForSelector('[data-testid="photo-card"]');
  });

  test('should navigate to detail page when clicking a photo', async ({ page }) => {
    // Click the first photo
    const firstPhoto = page.locator('[data-testid="photo-card"]').first();
    await firstPhoto.click();
    
    // Verify URL changed to detail page
    await expect(page).toHaveURL(/\/photos\/[a-zA-Z0-9-]+/);
    
    // Verify photo viewer is visible
    const photoViewer = page.locator('[data-testid="photo-viewer"]');
    await expect(photoViewer).toBeVisible();
  });

  test('should display large photo in viewer', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Check if large image is displayed
    const largeImage = page.locator('[data-testid="photo-viewer"] img');
    await expect(largeImage).toBeVisible();
    
    // Verify image has loaded
    await expect(largeImage).toHaveJSProperty('complete', true);
  });

  test('should display EXIF panel with photo information', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Check if EXIF panel is visible
    const exifPanel = page.locator('[data-testid="exif-panel"]');
    await expect(exifPanel).toBeVisible();
  });

  test('should display thumbnail strip at bottom', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Check if thumbnail strip is visible (use first() since there are two on desktop)
    const thumbnailStrip = page.locator('[data-testid="thumbnail-strip"]').first();
    await expect(thumbnailStrip).toBeVisible();
    
    // Verify thumbnails are present
    const thumbnails = page.locator('[data-testid="thumbnail-item"]');
    const count = await thumbnails.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should navigate between photos using thumbnail strip', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Get current URL
    const firstUrl = page.url();
    
    // Click second thumbnail
    const secondThumbnail = page.locator('[data-testid="thumbnail-item"]').nth(1);
    await secondThumbnail.click();
    
    // Wait for navigation
    await page.waitForTimeout(500);
    
    // Verify URL changed
    const secondUrl = page.url();
    expect(secondUrl).not.toBe(firstUrl);
  });

  test('should close detail page and return to gallery', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Wait for detail page to load
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    
    // Click close button (use force to avoid overlay issues)
    const closeButton = page.locator('[data-testid="close-button"]');
    await closeButton.click({ force: true });
    
    // Verify returned to home page
    await expect(page).toHaveURL('/');
    
    // Verify gallery is visible
    await expect(page.locator('[data-testid="waterfall-grid"]')).toBeVisible();
  });

  test('should navigate using keyboard arrows', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Wait for detail page to load
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(500);
    
    // Get current URL
    const firstUrl = page.url();
    
    // Press right arrow key
    await page.keyboard.press('ArrowRight');
    
    // Wait for navigation
    await page.waitForTimeout(1000);
    
    // Verify URL changed (only if there are multiple photos)
    const secondUrl = page.url();
    const thumbnails = page.locator('[data-testid="thumbnail-item"]');
    const count = await thumbnails.count();
    
    if (count > 1) {
      expect(secondUrl).not.toBe(firstUrl);
    }
  });

  test('should close detail page with Escape key', async ({ page }) => {
    // Navigate to detail page
    await page.locator('[data-testid="photo-card"]').first().click();
    
    // Wait for detail page to load
    await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
    await page.waitForTimeout(500);
    
    // Press Escape key
    await page.keyboard.press('Escape');
    
    // Verify returned to home page
    await expect(page).toHaveURL('/');
  });
});
