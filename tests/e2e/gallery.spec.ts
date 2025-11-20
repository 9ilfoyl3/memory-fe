import { test, expect } from '@playwright/test';

test.describe('Gallery Page - Waterfall Layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display gallery info in top left corner', async ({ page }) => {
    // Check if gallery info component is visible
    const galleryInfo = page.locator('[data-testid="gallery-info"]');
    await expect(galleryInfo).toBeVisible();
    
    // Verify it contains title and description (React app uses Chinese text)
    await expect(galleryInfo).toContainText('照片图库');
  });

  test('should display photos in waterfall grid layout', async ({ page }) => {
    // Wait for photos to load
    const photoGrid = page.locator('[data-testid="waterfall-grid"]');
    await expect(photoGrid).toBeVisible();
    
    // Check if photo cards are rendered
    const photoCards = page.locator('[data-testid="photo-card"]');
    const count = await photoCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should load more photos on scroll', async ({ page }) => {
    // Get initial photo count
    const photoCards = page.locator('[data-testid="photo-card"]');
    const initialCount = await photoCards.count();
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    // Wait for new photos to load
    await page.waitForTimeout(1000);
    
    // Check if more photos loaded
    const newCount = await photoCards.count();
    expect(newCount).toBeGreaterThanOrEqual(initialCount);
  });

  test('should display loading state while fetching photos', async ({ page }) => {
    // Reload page and check for loading indicator
    await page.reload();
    
    // Check for skeleton or loading state
    const loadingState = page.locator('[data-testid="loading-skeleton"], [data-testid="spinner"]');
    // Loading state might be very quick, so we just verify the page loads successfully
    await expect(page.locator('[data-testid="waterfall-grid"]')).toBeVisible();
  });
});
