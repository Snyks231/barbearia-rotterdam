import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/routes.js';
import { getDb } from './server/db.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser for JSON payloads
  app.use(express.json());

  // Initialize DB schema & seed on startup
  try {
    await getDb();
    console.log('Database initialized and ready.');
  } catch (err) {
    console.error('Failed to initialize database on startup:', err);
  }

  // Mount API endpoints
  app.use('/api', apiRouter);

  // Healthcheck endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'BARBEARIA ROTTERDAM API',
      timezone: 'America/Fortaleza',
      timestamp: new Date().toISOString()
    });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Barbearia Rotterdam server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
