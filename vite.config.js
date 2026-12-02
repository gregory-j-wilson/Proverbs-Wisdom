import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In `npm run dev`, serve /api/* with the Netlify function handlers directly
// (data goes to ./.data). `netlify dev` works too and uses real Blobs.
function localFunctions() {
  const routes = [
    [/^\/api\/auth\/[^/]+$/, './netlify/functions/auth.mjs'],
    [/^\/api\/favorites$/, './netlify/functions/favorites.mjs'],
    [/^\/api\/comments$/, './netlify/functions/comments.mjs'],
    [/^\/api\/highlights$/, './netlify/functions/highlights.mjs'],
  ];
  return {
    name: 'local-netlify-functions',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url.split('?')[0];
        const route = routes.find(([re]) => re.test(pathname));
        if (!route) return next();
        try {
          const mod = await server.ssrLoadModule(route[1]);
          const chunks = [];
          for await (const c of req) chunks.push(c);
          const request = new Request(`http://localhost${req.url}`, {
            method: req.method,
            headers: req.headers,
            body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
          });
          const response = await mod.default(request, {});
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          console.error(err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Server error' }));
        }
      });
    },
  };
}

export default defineConfig({ plugins: [react(), localFunctions()] });
