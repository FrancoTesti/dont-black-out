import { Router, type RequestHandler } from 'express';
import type { AuthController } from '../controllers/auth.controller';
import { createRateLimiter } from '../security/auth';

export function createAuthRouter(
  controller: AuthController,
  requireAuthMiddleware: RequestHandler,
): Router {
  const router = Router();
  const authLimiter = createRateLimiter();

  router.post('/register', authLimiter, controller.register);
  router.post('/login', authLimiter, controller.login);
  router.post('/logout', controller.logout);
  router.get('/me', requireAuthMiddleware, controller.me);

  return router;
}
