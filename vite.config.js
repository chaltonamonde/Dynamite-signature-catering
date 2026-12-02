import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

/**
 * Local dev-server rewrite so /chef-portal serves portal.html locally
 * identically to Vercel production routing.
 */
function standaloneAdminPortalPlugin() {
  return {
    name: 'standalone-admin-portal-rewrite',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url && /^\/chef-portal(?:\/.*)?(?:\?.*)?$/.test(req.url)) {
          req.url = '/portal.html';
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
// Use absolute '/' in production so nested routes on Vercel never break asset URLs.
// Set VITE_RELATIVE_BASE=true only if exporting a standalone file:// bundle.
export default defineConfig({
  base: process.env.VITE_RELATIVE_BASE === 'true' ? './' : '/',
  plugins: [react(), tailwindcss(), standaloneAdminPortalPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        portal: resolve(__dirname, 'portal.html'),
      },
    },
  },
});
