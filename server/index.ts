import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import 'dotenv/config';
import { registerRoutes } from './routes';
import { setupVite, serveStatic, log } from './vite';
import { reverseProxy } from './proxy'; // ensure this exists and streams correctly

const app = express();


// CORS: restrict to your dev origin
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Simple health for proxy endpoint
app.get('/proxy', (_req, res) => {
  res.json({
    status: 'Proxy is running',
    upstream: process.env.UPSTREAM_URL ?? null,
  });
});

// Proxy forwarding route (must be before body parsers)
app.use('/proxy', async (req: Request, res: Response) => {
  try {
    const upstream = (process.env.UPSTREAM_URL ?? 'http://localhost:5173').replace(/\/$/, '');
    // Protect: do not allow client-supplied target; only forward to configured upstream
    const forwardPath = req.originalUrl.replace(/^\/proxy/, '') || '/';
    const targetUrl = new URL(forwardPath, upstream).toString();

    // reverseProxy must stream request and response, copying status, headers, body.
    await reverseProxy.proxyRequest(req as any, res as any, targetUrl);
  } catch (err) {
    console.error('Error in /proxy route', err);
    if (!res.headersSent) {
      res.status(502).json({ error: 'Proxy error' });
    }
  }
});

// Body parsers for your own API routes
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Logging middleware (capture JSON responses)
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJson: any = undefined;
  const originalJson = res.json.bind(res);

  res.json = function (body: any) {
    capturedJson = body;
    return originalJson(body);
  } as any;

  res.on('finish', () => {
    if (path.startsWith('/api')) {
      const duration = Date.now() - start;
      let line = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJson) line += ` :: ${JSON.stringify(capturedJson)}`;
      if (line.length > 200) line = line.slice(0, 199) + '…';
      log(line);
    }
  });

  next();
});

// registerRoutes should return an http.Server (or you can create one)
(async () => {
  const server = await registerRoutes(app);

  // centralized error handler — don't rethrow after responding
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    if (!res.headersSent) {
      res.status(status).json({ message });
    } else {
      console.error('Error after headers sent', err);
    }
    // log the error, but do not throw; prevent server crash
    console.error(err);
  });

  if (process.env.NODE_ENV === 'development') {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({ port, host: '0.0.0.0' }, () => {
    log(`serving on port ${port}`);
  });

  // If you need WebSocket proxying, make sure reverseProxy wires server 'upgrade' events
})();
