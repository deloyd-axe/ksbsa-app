import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { DeviceStage } from './components/DeviceStage';
import { useMediaQuery } from './lib/useMediaQuery';
import './index.css';

function Root() {
  const wide = useMediaQuery('(min-width: 820px) and (min-height: 620px)');
  const forcePhone = new URLSearchParams(window.location.search).has('mobile');

  if (wide && !forcePhone) {
    return (
      <DeviceStage>
        <App />
      </DeviceStage>
    );
  }

  return (
    <div className="mobile-stage">
      <div className="mobile-viewport">
        <App />
      </div>
    </div>
  );
}

// Offline-friendly static asset cache (production build only — Vite HMR never touches it).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL || '/';
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      // Registration is best-effort; the app works without it.
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <Root />
    </BrowserRouter>
  </StrictMode>,
);
