import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The mobile app talks to the same Worker API as the website. In development the
// requests are proxied to the deployed Worker so the app runs against real data.
const API_ORIGIN = process.env.VITE_API_ORIGIN || 'https://ksbsamaterials.vercel.app';

export default defineConfig({
  // Sub-path on GitHub Pages (CI sets VITE_BASE=/ksbsa-app/); '/' in dev.
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true,
    host: '127.0.0.1',
    proxy: {
      '/api': { target: API_ORIGIN, changeOrigin: true },
      '/coursematerial': { target: API_ORIGIN, changeOrigin: true },
    },
  },
  preview: {
    port: 4174,
    strictPort: true,
    host: '127.0.0.1',
  },
});
