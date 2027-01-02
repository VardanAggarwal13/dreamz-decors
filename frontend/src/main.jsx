import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// After a redeploy, an open tab asks for page files that no longer exist: reload once.
window.addEventListener('vite:preloadError', () => {
  if (Date.now() - Number(sessionStorage.getItem('dd:reloaded') || 0) < 10_000) return;
  sessionStorage.setItem('dd:reloaded', String(Date.now()));
  window.location.reload();
});

// These pages arrive pre-built. Fetch their code before React replaces the
// content, so visitors don't see a spinner in between.
const path = window.location.pathname.replace(/\/$/, '');
const pageCode = ['/about', '/shipping', '/faq', '/contact', '/terms'].includes(path)
  ? () => import('./pages/ContentPage')
  : path === '/size-guide'
    ? () => import('./pages/SizeGuide')
    : path === '/gold-foil-wall-art'
      ? () => import('./pages/GoldFoil')
      : null;

Promise.resolve(pageCode?.())
  .catch(() => {})
  .finally(() => {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </React.StrictMode>
    );
  });
