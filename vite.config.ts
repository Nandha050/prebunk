import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      define: {
        // Expose GEMINI_API_KEY for development (NOT for production builds)
        '__GEMINI_API_KEY__': JSON.stringify(env.GEMINI_API_KEY || '')
      },
      plugins: [react()],
      // No client-side env injection for the Gemini key; serverless reads it directly.
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
