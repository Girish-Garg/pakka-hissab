import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // While developing, the page runs on its own port and passes /api calls to the server.
  server: { proxy: { '/api': 'http://localhost:3000' } },
  // Plain file names, without the usual random letters, so public/sw.js can list them.
  build: {
    rolldownOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
