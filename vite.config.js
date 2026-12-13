import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { proxyRedGifs } from './redgifs-proxy.mjs';
import { proxyPornhub } from './pornhub-proxy.mjs';

const redGifsApi = {
  name: 'redgifs-api-proxy',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const requestUrl = new URL(request.url, 'http://localhost');
      if (requestUrl.pathname.startsWith('/api/redgifs/')) {
        proxyRedGifs(request, response, requestUrl);
        return;
      }
      if (requestUrl.pathname.startsWith('/api/pornhub/')) {
        proxyPornhub(request, response, requestUrl);
        return;
      }
      next();
    });
  },
};

export default defineConfig({
  plugins: [react(), redGifsApi],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['.e2b.app'],
  },
});
