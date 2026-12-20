// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://yefermenn.github.io',
  base: process.env.ASTRO_BASE ?? '/hilobloom',
  vite: {
    plugins: [tailwindcss()],
  },
});
