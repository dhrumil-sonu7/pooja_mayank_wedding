import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Auto-discover custom website tab icon dropped into assets/icons/favicon.*
const customFavicons = import.meta.glob('../assets/icons/favicon.{png,jpg,jpeg,webp,svg,ico}', {
  eager: true,
  import: 'default',
});
const customFaviconUrl = Object.values(customFavicons)[0];

if (customFaviconUrl && typeof document !== 'undefined') {
  const iconEl = document.getElementById('site-favicon');
  const appleIconEl = document.getElementById('site-apple-icon');
  if (iconEl) iconEl.href = customFaviconUrl;
  if (appleIconEl) appleIconEl.href = customFaviconUrl;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
