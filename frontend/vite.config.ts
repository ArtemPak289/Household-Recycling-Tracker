import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const target =
    loadEnv(mode, '.', 'API_').API_TARGET || 'http://localhost:8080';
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
        },
        '/swagger-ui': {
          target,
          changeOrigin: true,
        },
        '/v3/api-docs': {
          target,
          changeOrigin: true,
        },
      },
    },
  };
});
