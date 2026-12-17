import { Router, type RequestHandler } from 'express';
import type { CatalogController } from '../controllers/catalog.controller';

export function createCatalogRouter(
  controller: CatalogController,
  optionalAuthMiddleware: RequestHandler,
): Router {
  const router = Router();

  router.get('/archetypes', controller.getArchetypes);
  router.get('/endings', optionalAuthMiddleware, controller.getEndings);

  return router;
}
