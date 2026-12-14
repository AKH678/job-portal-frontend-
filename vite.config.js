import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the browser calls /api/... on the Vite server, which forwards to the
// API Gateway. Same origin, so no CORS setup is needed. Override the target with
// VITE_PROXY_TARGET if the gateway is not on localhost:8080.
const gateway = process.env.VITE_PROXY_TARGET || 'http://localhost:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: gateway, changeOrigin: true },
    },
  },
  preview: {
    port: 5173,
    proxy: {
      '/api': { target: gateway, changeOrigin: true },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
  },
});
