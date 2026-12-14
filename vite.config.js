import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The API is served by Express; this proxy is only for local development.
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  // Vercel serves this directory as static frontend assets.
  publicDir: false,
  build: {
    outDir: 'public',
    emptyOutDir: true
  }
});
