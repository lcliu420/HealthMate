import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { parse } from 'yaml';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, '');
  const config = parse(readFileSync(new URL('../config.yml', import.meta.url), 'utf8'));
  const backendHost = env.BACKEND_HOST || config.backend_host;
  const backendPort = Number(env.BACKEND_PORT || config.backend_port);
  const port = Number(env.FRONTEND_PORT || config.frontend_port);
  const proxy = {
    '/api': { target: `http://${backendHost}:${backendPort}`, changeOrigin: true },
  };

  return {
    plugins: [react()],
    server: { host: '127.0.0.1', port, strictPort: true, proxy },
    preview: { host: '127.0.0.1', port, strictPort: true, proxy },
  };
});
