import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves project sites from https://<user>.github.io/<repo>/,
// so assets must be resolved relative to that sub-path.
// The deploy workflow sets BASE_PATH to "/<repo>/" automatically.
// Locally (dev/preview) the default "/botany/" is used; override with BASE_PATH=/ for a root domain.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/botany/',
  plugins: [react()],
});
