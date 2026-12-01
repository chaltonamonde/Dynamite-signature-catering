import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
// Use absolute '/' in production so nested routes on Vercel never break asset URLs.
// Set VITE_RELATIVE_BASE=true only if exporting a standalone file:// bundle.
export default defineConfig({
  base: process.env.VITE_RELATIVE_BASE === 'true' ? './' : '/',
  plugins: [react(), tailwindcss()],
});
