import { test, expect } from '@playwright/test';

test.describe('Live Photo Playback', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    // Wait for photos to load
    await page.waitForSelector('[data-testid="photo-card"]');
  });

  test('should display live photo indicator on cards', async ({ page }) => {
    // Look for live photo indicators in the gallery
    const livePhotoCards = page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    });
    
    // If there are live photos, verify indicator is visible
    const count = await livePhotoCards.count();
    if (count > 0) {
      const indicator = livePhotoCards.first().locator('[data-testid="live-photo-indicator"]');
      await expect(indicator).toBeVisible();
    }
  });

  test('should show live photo player in detail view', async ({ page }) => {
    // Find a live photo card
    const livePhotoCard = page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).first();
    
    // Check if live photos exist
    const count = await page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).count();
    
    if (count > 0) {
      // Click the live photo
      await livePhotoCard.click();
      
      // Wait for detail page
      await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
      
      // Verify live photo player is visible
      const livePhotoPlayer = page.locator('[data-testid="live-photo-player"]');
      await expect(livePhotoPlayer).toBeVisible();
    }
  });

  test('should play live photo video when play button clicked', async ({ page }) => {
    // Find and click a live photo
    const livePhotoCard = page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).first();
    
    const count = await page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).count();
    
    if (count > 0) {
      await livePhotoCard.click();
      await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
      
      // Find play button
      const playButton = page.locator('[data-testid="live-photo-play-button"]');
      await expect(playButton).toBeVisible();
      
      // Click play button
      await playButton.click();
      
      // Verify video element is playing
      const video = page.locator('[data-testid="live-photo-video"]');
      await expect(video).toBeVisible();
      
      // Check if video is playing
      const isPaused = await video.evaluate((el: HTMLVideoElement) => el.paused);
      expect(isPaused).toBe(false);
    }
  });

  test('should pause live photo video when pause button clicked', async ({ page }) => {
    // Find and click a live photo
    const livePhotoCard = page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).first();
    
    const count = await page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).count();
    
    if (count > 0) {
      await livePhotoCard.click();
      await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
      
      // Play the video first
      const playButton = page.locator('[data-testid="live-photo-play-button"]');
      await playButton.click();
      
      // Wait a moment for video to start
      await page.waitForTimeout(500);
      
      // Click pause button (same button toggles)
      await playButton.click();
      
      // Verify video is paused
      const video = page.locator('[data-testid="live-photo-video"]');
      const isPaused = await video.evaluate((el: HTMLVideoElement) => el.paused);
      expect(isPaused).toBe(true);
    }
  });

  test('should loop live photo video continuously', async ({ page }) => {
    // Find and click a live photo
    const livePhotoCard = page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).first();
    
    const count = await page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).count();
    
    if (count > 0) {
      await livePhotoCard.click();
      await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
      
      // Verify video has loop attribute
      const video = page.locator('[data-testid="live-photo-video"]');
      const hasLoop = await video.evaluate((el: HTMLVideoElement) => el.loop);
      expect(hasLoop).toBe(true);
    }
  });

  test('should display static image when live photo is not playing', async ({ page }) => {
    // Find and click a live photo
    const livePhotoCard = page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).first();
    
    const count = await page.locator('[data-testid="photo-card"]').filter({
      has: page.locator('[data-testid="live-photo-indicator"]')
    }).count();
    
    if (count > 0) {
      await livePhotoCard.click();
      await page.waitForURL(/\/photos\/[a-zA-Z0-9-]+/);
      
      // Verify static image is visible initially
      const staticImage = page.locator('[data-testid="photo-viewer"] img');
      await expect(staticImage).toBeVisible();
    }
  });
});
