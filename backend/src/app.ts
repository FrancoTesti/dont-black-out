import 'reflect-metadata';
import 'dotenv/config';
import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { Express } from 'express';
import { EntityManager, MikroORM, RequestContext } from '@mikro-orm/postgresql';
import { AuthController } from './controllers/auth.controller';
import { CatalogController } from './controllers/catalog.controller';
import { GameController } from './controllers/game.controller';
import config from './mikro-orm.config';
import { createAuthRouter } from './routes/auth.routes';
import { createCatalogRouter } from './routes/catalog.routes';
import { createGameRouter } from './routes/game.routes';
import { createHealthRouter } from './routes/health.routes';
import { createTtsRouter } from './routes/tts.routes';
import { createRevocationList, optionalAuth, requireAuth } from './security/auth';
import { securityHeaders } from './security/headers';
import { AuthService } from './services/auth.service';
import { CatalogService } from './services/catalog.service';
import { GameService } from './services/game.service';
import { errorHandler } from './shared/error-handler';
import { HttpError } from './shared/http-error';

export function createApp(orm?: MikroORM): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders);

  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  const allowedOrigin = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .trim()
    .replace(/\/+$/, '');
  const allowedOrigins = new Set([allowedOrigin]);
  if (allowedOrigin === 'http://localhost:5173') {
    allowedOrigins.add('http://127.0.0.1:5173');
  } else if (allowedOrigin === 'http://127.0.0.1:5173') {
    allowedOrigins.add('http://localhost:5173');
  }

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type,Authorization,Accept-Language,X-Guest-Token',
      );
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  app.use('/api/health', createHealthRouter());
  app.use('/api/tts', createTtsRouter());

  if (orm) {
    app.use((_req, _res, next) => {
      RequestContext.create(orm.em, next);
    });

    const getEm = (): EntityManager => {
      const em = RequestContext.getEntityManager();
      if (!em) throw new Error('EntityManager not available in current request context');
      return em as EntityManager;
    };

    const revocations = createRevocationList();
    const authService = new AuthService(getEm);
    const loadAccount = (userId: number) => authService.loadAccount(userId);
    const requireAuthMiddleware = requireAuth(loadAccount, revocations);
    const optionalAuthMiddleware = optionalAuth(loadAccount, revocations);

    const authController = new AuthController(authService, revocations);
    const catalogService = new CatalogService(getEm);
    const catalogController = new CatalogController(catalogService);
    const gameService = new GameService(getEm);
    const gameController = new GameController(gameService);
    app.use('/api/auth', createAuthRouter(authController, requireAuthMiddleware));
    app.use('/api', createCatalogRouter(catalogController, optionalAuthMiddleware));
    app.use('/api', createGameRouter(gameController, optionalAuthMiddleware));
  }

  app.use('/api', (_req, _res, next) => {
    next(new HttpError(404, 'Endpoint not found'));
  });

  const frontendDist = path.resolve(__dirname, '../../frontend/dist');
  if (existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get('{*splat}', (_req, res) => {
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}

async function startServer(): Promise<void> {
  const port = Number(process.env.PORT ?? 3000);
  const orm = await MikroORM.init(config);
  const app = createApp(orm);

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error(
      'Failed to start server. Make sure PostgreSQL is running (docker compose up -d).',
    );
    console.error(err);
    process.exit(1);
  });
}
