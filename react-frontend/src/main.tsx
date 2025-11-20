/**
 * Main Entry Point
 * 
 * This is the entry point for the React application.
 * It imports global styles, sets up React StrictMode, and renders the App component to the DOM.
 * 
 * Features:
 * - React 18 createRoot API for concurrent features
 * - StrictMode for development warnings and best practices
 * - Global styles import (Tailwind CSS + custom styles)
 * 
 * Requirements: 1.1, 1.4
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';

// Get the root element from the DOM
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element. Make sure there is a <div id="root"></div> in your index.html');
}

// Create root and render the application
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
