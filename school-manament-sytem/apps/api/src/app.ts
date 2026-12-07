import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error';
import { requestId } from './middleware/requestId';
import { createRouter, type RouterDeps } from './router';
import { logger } from './utils/logger';

export function createApp(deps: RouterDeps = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // behind Railway/Render/Vercel proxies: correct client IPs for rate limits and audit

  app.use(requestId);
  app.use(pinoHttp({ logger }));
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  app.use('/api/v1', createRouter(deps));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
