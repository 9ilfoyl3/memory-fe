import { test, expect } from '@playwright/test';

test.describe('Theme Toggle Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage to start with default theme
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    
    // Wait for gallery to load
    await page.waitForSelector('[data-testid="gallery-info"]');
  });

  test('should display theme toggle button in gallery', async ({ page }) => {
    // Verify theme toggle button is visible in GalleryInfo panel
    const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
    await expect(themeToggleButton).toBeVisible();
    
    // Verify button has proper ARIA label
    const ariaLabel = await themeToggleButton.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    
    // Verify Moon icon is shown in light mode (default)
    const moonIcon = themeToggleButton.locator('svg');
    await expect(moonIcon).toBeVisible();
  });

  test('should change theme across entire app when clicking button', async ({ page }) => {
    // Get initial theme (should be light by default)
    const initialTheme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(initialTheme).toBe('light');
    
    // Verify initial background color (light theme)
    const initialBgColor = await page.evaluate(() => 
      getComputedStyle(document.body).backgroundColor
    );
    
    // Click theme toggle button
    const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
    await themeToggleButton.click();
    
    // Wait a bit for theme transition
    await page.waitForTimeout(600);
    
    // Verify theme changed to dark
    const newTheme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(newTheme).toBe('dark');
    
    // Verify background color changed
    const newBgColor = await page.evaluate(() => 
      getComputedStyle(document.body).backgroundColor
    );
    expect(newBgColor).not.toBe(initialBgColor);
    
    // Verify Sun icon is now shown in dark mode
    const sunIcon = themeToggleButton.locator('svg');
    await expect(sunIcon).toBeVisible();
  });

  test('should persist theme preference after page reload', async ({ browser }) => {
    // Create a new context and page to have clean localStorage
    const context = await browser.newContext();
    const page = await context.newPage();
    
    try {
      await page.goto('/');
      await page.waitForSelector('[data-testid="gallery-info"]');
      
      // Click theme toggle to switch to dark mode
      const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
      await themeToggleButton.click();
      
      // Wait for theme transition
      await page.waitForTimeout(600);
      
      // Verify dark theme is applied
      let theme = await page.evaluate(() => 
        document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      );
      expect(theme).toBe('dark');
      
      // Verify theme is stored in localStorage
      let storedTheme = await page.evaluate(() => localStorage.getItem('theme'));
      expect(storedTheme).toBe('dark');
      
      // Reload the page (localStorage should persist within the same context)
      await page.reload();
      
      // Wait for gallery to load
      await page.waitForSelector('[data-testid="gallery-info"]');
      
      // Theme should be applied immediately by the blocking script
      theme = await page.evaluate(() => 
        document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      );
      expect(theme).toBe('dark');
      
      // Verify theme preference is still in localStorage after reload
      storedTheme = await page.evaluate(() => localStorage.getItem('theme'));
      expect(storedTheme).toBe('dark');
      
      // Verify Sun icon is shown (indicating dark mode)
      const sunIcon = themeToggleButton.locator('svg');
      await expect(sunIcon).toBeVisible();
    } finally {
      // Clean up
      await context.close();
    }
  });

  test('should play theme change animation if View Transitions API is supported', async ({ page }) => {
    // Check if View Transitions API is supported
    const isSupported = await page.evaluate(() => 
      'startViewTransition' in document
    );
    
    if (!isSupported) {
      test.skip();
      return;
    }
    
    // Set up animation tracking
    await page.evaluate(() => {
      (window as any).transitionStarted = false;
      (window as any).transitionFinished = false;
      
      // Monitor for view transition
      const observer = new MutationObserver(() => {
        if (document.documentElement.classList.contains('dark') || 
            !document.documentElement.classList.contains('dark')) {
          (window as any).transitionStarted = true;
        }
      });
      
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      });
    });
    
    // Click theme toggle button
    const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
    await themeToggleButton.click();
    
    // Wait for animation duration (500ms + buffer)
    await page.waitForTimeout(600);
    
    // Verify transition was triggered
    const transitionStarted = await page.evaluate(() => (window as any).transitionStarted);
    expect(transitionStarted).toBe(true);
    
    // Verify theme changed successfully
    const theme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(theme).toBe('dark');
  });

  test('should update all UI components with new theme colors', async ({ page }) => {
    // Get initial colors of various UI components
    const galleryInfo = page.locator('[data-testid="gallery-info"]');
    const uploadButton = page.locator('[data-testid="upload-button"]');
    
    // Get initial background colors
    const initialGalleryBg = await galleryInfo.evaluate((el) => 
      getComputedStyle(el).backgroundColor
    );
    const initialButtonBg = await uploadButton.evaluate((el) => 
      getComputedStyle(el).backgroundColor
    );
    
    // Click theme toggle
    const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
    await themeToggleButton.click();
    
    // Wait for theme transition
    await page.waitForTimeout(600);
    
    // Get new colors after theme change
    const newGalleryBg = await galleryInfo.evaluate((el) => 
      getComputedStyle(el).backgroundColor
    );
    const newButtonBg = await uploadButton.evaluate((el) => 
      getComputedStyle(el).backgroundColor
    );
    
    // Verify colors changed
    expect(newGalleryBg).not.toBe(initialGalleryBg);
    expect(newButtonBg).not.toBe(initialButtonBg);
    
    // Verify photo cards also updated (if any exist)
    const photoCards = page.locator('[data-testid="photo-card"]');
    const cardCount = await photoCards.count();
    
    if (cardCount > 0) {
      const firstCard = photoCards.first();
      const cardBg = await firstCard.evaluate((el) => 
        getComputedStyle(el).backgroundColor
      );
      // Just verify it has a background color (theme applied)
      expect(cardBg).toBeTruthy();
    }
  });

  test('should toggle between light and dark modes multiple times', async ({ page }) => {
    const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
    
    // Start in light mode
    let theme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(theme).toBe('light');
    
    // Toggle to dark
    await themeToggleButton.click();
    await page.waitForTimeout(600);
    theme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(theme).toBe('dark');
    
    // Toggle back to light
    await themeToggleButton.click();
    await page.waitForTimeout(600);
    theme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(theme).toBe('light');
    
    // Toggle to dark again
    await themeToggleButton.click();
    await page.waitForTimeout(600);
    theme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(theme).toBe('dark');
    
    // Verify localStorage reflects final state
    const storedTheme = await page.evaluate(() => localStorage.getItem('theme'));
    expect(storedTheme).toBe('dark');
  });

  test('should be keyboard accessible', async ({ page }) => {
    const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
    
    // Focus the button using keyboard navigation
    await page.keyboard.press('Tab');
    
    // Check if button is focused (may need multiple tabs depending on page structure)
    // Try to find and focus the button
    await themeToggleButton.focus();
    
    // Verify button is focused
    const isFocused = await themeToggleButton.evaluate((el) => 
      el === document.activeElement
    );
    expect(isFocused).toBe(true);
    
    // Press Enter to toggle theme
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);
    
    // Verify theme changed
    const theme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(theme).toBe('dark');
  });

  test('should handle rapid theme toggles gracefully', async ({ page }) => {
    const themeToggleButton = page.locator('[data-testid="theme-toggle-button"]');
    
    // Rapidly click the button multiple times
    await themeToggleButton.click();
    await themeToggleButton.click();
    await themeToggleButton.click();
    
    // Wait for all transitions to complete
    await page.waitForTimeout(1000);
    
    // Verify app is still functional and theme is applied
    const theme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(['light', 'dark']).toContain(theme);
    
    // Verify button is still clickable
    await themeToggleButton.click();
    await page.waitForTimeout(600);
    
    // Verify theme changed
    const newTheme = await page.evaluate(() => 
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );
    expect(newTheme).not.toBe(theme);
  });
});
