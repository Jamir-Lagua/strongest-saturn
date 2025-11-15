// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  output: 'static', // Static site generation - no adapter needed
  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: {
        // Allow serving files from project root
        strict: false
      },
      hmr: {
        // Increase timeout to prevent "transport invoke timed out" errors
        timeout: 120000 // 2 minutes instead of 60 seconds
      }
    },
    optimizeDeps: {
      // Force re-optimization on server start
      force: true
    }
  }
});