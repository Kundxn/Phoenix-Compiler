import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  handleHealth,
  handleExecute,
  handleAiChat,
  handleAiAnalyze,
} from './server/handlers.js';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// API routes
app.get('/api/health', (req: Request, res: Response) => handleHealth(req, res));
app.post('/api/execute', (req: Request, res: Response) => handleExecute(req, res));
app.post('/api/compile', (req: Request, res: Response) => handleExecute(req, res));
app.post('/api/ai/chat', (req: Request, res: Response) => handleAiChat(req, res));
app.post('/api/ai/analyze', (req: Request, res: Response) => handleAiAnalyze(req, res));

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🔥 Phoenix Compiler Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
