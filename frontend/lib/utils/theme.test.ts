import { getStoredTheme, storeTheme, applyTheme, calculateAnimationRadius } from './theme';

describe('Theme Utilities', () => {
  let localStorageMock: { [key: string]: string };

  beforeEach(() => {
    // Mock localStorage
    localStorageMock = {};
    
    global.Storage.prototype.getItem = jest.fn((key: string) => localStorageMock[key] || null);
    global.Storage.prototype.setItem = jest.fn((key: string, value: string) => {
      localStorageMock[key] = value;
    });
    global.Storage.prototype.removeItem = jest.fn((key: string) => {
      delete localStorageMock[key];
    });
    global.Storage.prototype.clear = jest.fn(() => {
      localStorageMock = {};
    });

    // Mock console.warn to avoid cluttering test output
    jest.spyOn(console, 'warn').mockImplementation(() => {});

    // Mock document.documentElement
    document.documentElement.classList.remove('dark');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getStoredTheme', () => {
    it('returns "light" when light theme is stored', () => {
      localStorageMock['theme'] = 'light';
      expect(getStoredTheme()).toBe('light');
    });

    it('returns "dark" when dark theme is stored', () => {
      localStorageMock['theme'] = 'dark';
      expect(getStoredTheme()).toBe('dark');
    });

    it('returns null when no theme is stored', () => {
      expect(getStoredTheme()).toBeNull();
    });

    it('returns null when invalid theme value is stored', () => {
      localStorageMock['theme'] = 'invalid';
      expect(getStoredTheme()).toBeNull();
    });

    it('returns null and logs warning when localStorage throws error', () => {
      global.Storage.prototype.getItem = jest.fn(() => {
        throw new Error('localStorage not available');
      });

      const result = getStoredTheme();
      
      expect(result).toBeNull();
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to read theme from localStorage:',
        expect.any(Error)
      );
    });
  });

  describe('storeTheme', () => {
    it('saves light theme to localStorage', () => {
      storeTheme('light');
      expect(localStorageMock['theme']).toBe('light');
    });

    it('saves dark theme to localStorage', () => {
      storeTheme('dark');
      expect(localStorageMock['theme']).toBe('dark');
    });

    it('overwrites existing theme value', () => {
      localStorageMock['theme'] = 'light';
      storeTheme('dark');
      expect(localStorageMock['theme']).toBe('dark');
    });

    it('logs warning when localStorage throws error', () => {
      global.Storage.prototype.setItem = jest.fn(() => {
        throw new Error('localStorage quota exceeded');
      });

      storeTheme('dark');
      
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to store theme in localStorage:',
        expect.any(Error)
      );
    });
  });

  describe('applyTheme', () => {
    it('adds dark class when dark theme is applied', () => {
      applyTheme('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('removes dark class when light theme is applied', () => {
      document.documentElement.classList.add('dark');
      applyTheme('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('does not add dark class when light theme is applied', () => {
      applyTheme('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('keeps dark class when dark theme is applied multiple times', () => {
      applyTheme('dark');
      applyTheme('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  describe('calculateAnimationRadius', () => {
    beforeEach(() => {
      // Mock window dimensions
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1080,
      });
    });

    it('calculates correct radius from top-left corner', () => {
      const radius = calculateAnimationRadius(0, 0);
      // Distance to bottom-right corner: sqrt(1920^2 + 1080^2)
      const expected = Math.hypot(1920, 1080);
      expect(radius).toBe(expected);
    });

    it('calculates correct radius from top-right corner', () => {
      const radius = calculateAnimationRadius(1920, 0);
      // Distance to bottom-left corner: sqrt(1920^2 + 1080^2)
      const expected = Math.hypot(1920, 1080);
      expect(radius).toBe(expected);
    });

    it('calculates correct radius from bottom-left corner', () => {
      const radius = calculateAnimationRadius(0, 1080);
      // Distance to top-right corner: sqrt(1920^2 + 1080^2)
      const expected = Math.hypot(1920, 1080);
      expect(radius).toBe(expected);
    });

    it('calculates correct radius from bottom-right corner', () => {
      const radius = calculateAnimationRadius(1920, 1080);
      // Distance to top-left corner: sqrt(1920^2 + 1080^2)
      const expected = Math.hypot(1920, 1080);
      expect(radius).toBe(expected);
    });

    it('calculates correct radius from center', () => {
      const radius = calculateAnimationRadius(960, 540);
      // Distance to any corner: sqrt(960^2 + 540^2)
      const expected = Math.hypot(960, 540);
      expect(radius).toBe(expected);
    });

    it('calculates correct radius from arbitrary position', () => {
      const x = 500;
      const y = 300;
      const radius = calculateAnimationRadius(x, y);
      
      // Distance to farthest corner
      const maxX = Math.max(x, 1920 - x); // 1420
      const maxY = Math.max(y, 1080 - y); // 780
      const expected = Math.hypot(maxX, maxY);
      
      expect(radius).toBe(expected);
    });

    it('handles different viewport dimensions', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 800,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 600,
      });

      const radius = calculateAnimationRadius(100, 100);
      const maxX = Math.max(100, 800 - 100); // 700
      const maxY = Math.max(100, 600 - 100); // 500
      const expected = Math.hypot(maxX, maxY);
      
      expect(radius).toBe(expected);
    });
  });
});
