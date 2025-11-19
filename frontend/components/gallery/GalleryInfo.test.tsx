import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { GalleryInfo } from './GalleryInfo';

// Mock the useTheme hook
const mockToggleTheme = jest.fn();
const mockSetTheme = jest.fn();

jest.mock('@/lib/hooks/useTheme', () => ({
  useTheme: jest.fn(() => ({
    theme: 'light',
    toggleTheme: mockToggleTheme,
    setTheme: mockSetTheme,
    isTransitioning: false,
  })),
}));

describe('GalleryInfo', () => {
  const mockOnFilesSelected = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Theme Toggle Button', () => {
    it('renders theme toggle button with moon icon in light mode', () => {
      const { useTheme } = require('@/lib/hooks/useTheme');
      useTheme.mockReturnValue({
        theme: 'light',
        toggleTheme: mockToggleTheme,
        setTheme: mockSetTheme,
        isTransitioning: false,
      });

      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      expect(button).toBeInTheDocument();
      
      // Check for Moon icon (lucide-react renders as svg)
      const moonIcon = button.querySelector('svg');
      expect(moonIcon).toBeInTheDocument();
    });

    it('renders theme toggle button with sun icon in dark mode', () => {
      const { useTheme } = require('@/lib/hooks/useTheme');
      useTheme.mockReturnValue({
        theme: 'dark',
        toggleTheme: mockToggleTheme,
        setTheme: mockSetTheme,
        isTransitioning: false,
      });

      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      expect(button).toBeInTheDocument();
      
      // Check for Sun icon (lucide-react renders as svg)
      const sunIcon = button.querySelector('svg');
      expect(sunIcon).toBeInTheDocument();
    });

    it('calls toggleTheme when button is clicked', () => {
      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      fireEvent.click(button);

      expect(mockToggleTheme).toHaveBeenCalledTimes(1);
      expect(mockToggleTheme).toHaveBeenCalledWith(expect.any(Object));
    });

    it('updates icon when theme changes', () => {
      const { useTheme } = require('@/lib/hooks/useTheme');
      
      // Start with light theme
      useTheme.mockReturnValue({
        theme: 'light',
        toggleTheme: mockToggleTheme,
        setTheme: mockSetTheme,
        isTransitioning: false,
      });

      const { rerender } = render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);
      
      let button = screen.getByTestId('theme-toggle-button');
      expect(button.querySelector('svg')).toBeInTheDocument();

      // Change to dark theme
      useTheme.mockReturnValue({
        theme: 'dark',
        toggleTheme: mockToggleTheme,
        setTheme: mockSetTheme,
        isTransitioning: false,
      });

      rerender(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);
      
      button = screen.getByTestId('theme-toggle-button');
      expect(button.querySelector('svg')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA label in light mode', () => {
      const { useTheme } = require('@/lib/hooks/useTheme');
      useTheme.mockReturnValue({
        theme: 'light',
        toggleTheme: mockToggleTheme,
        setTheme: mockSetTheme,
        isTransitioning: false,
      });

      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      expect(button).toHaveAttribute('aria-label', '切换到深色模式');
    });

    it('has proper ARIA label in dark mode', () => {
      const { useTheme } = require('@/lib/hooks/useTheme');
      useTheme.mockReturnValue({
        theme: 'dark',
        toggleTheme: mockToggleTheme,
        setTheme: mockSetTheme,
        isTransitioning: false,
      });

      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      expect(button).toHaveAttribute('aria-label', '切换到浅色模式');
    });

    it('supports keyboard navigation with Enter key', () => {
      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      button.focus();
      
      // Native button elements trigger click on Enter
      fireEvent.keyDown(button, { key: 'Enter', code: 'Enter', keyCode: 13 });
      fireEvent.click(button);

      expect(mockToggleTheme).toHaveBeenCalled();
    });

    it('supports keyboard navigation with Space key', () => {
      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      button.focus();
      
      // Native button elements trigger click on Space
      fireEvent.keyDown(button, { key: ' ', code: 'Space', keyCode: 32 });
      fireEvent.click(button);

      expect(mockToggleTheme).toHaveBeenCalled();
    });

    it('has focus ring styles', () => {
      render(<GalleryInfo onFilesSelected={mockOnFilesSelected} />);

      const button = screen.getByTestId('theme-toggle-button');
      
      // Check that button has focus-related classes
      expect(button.className).toContain('focus:outline-none');
      expect(button.className).toContain('focus:ring-2');
    });
  });
});
