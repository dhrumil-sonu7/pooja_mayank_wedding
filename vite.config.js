import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createBlessingsMiddleware } from './server/blessingsHandler.js';

function blessingsApiPlugin() {
  const middleware = createBlessingsMiddleware(process.cwd());
  return {
    name: 'wedding-blessings-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), blessingsApiPlugin()],
  server: {
    watch: {
      ignored: ['**/*.crdownload', '**/*.tmp', '**/*.part', '**/collected-blessings/**'],
    },
  },
});
