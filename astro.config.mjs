// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  output: 'static', // Static site generation - no adapter needed
  vite: {
    plugins: [tailwindcss()]
  }
});