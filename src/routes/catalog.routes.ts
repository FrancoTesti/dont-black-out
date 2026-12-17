import { Router, type RequestHandler } from 'express';
import type { EntityManager } from '@mikro-orm/postgresql';
import { Archetype } from '../entities/Archetype.entity';
import { Ending } from '../entities/Ending.entity';
import { UserEnding } from '../entities/UserEnding.entity';
import { resolveRequestLocale } from '../shared/locale';
import { resolveLocalizedText } from '../types/i18n';

export function createCatalogRouter(
  getEm: () => EntityManager,
  optionalAuthMiddleware: RequestHandler,
): Router {
  const router = Router();

  router.get('/archetypes', async (req, res, next) => {
    try {
      const locale = resolveRequestLocale(req);
      const archetypes = await getEm().find(Archetype, {}, { orderBy: { id: 'asc' } });
      res.json({
        archetypes: archetypes.map((item) => ({
          code: item.code,
          name: resolveLocalizedText(item.name, locale),
          description: resolveLocalizedText(item.description, locale),
          startingCash: item.startingCash,
          startingEnergy: item.startingEnergy,
          startingHype: item.startingHype,
          startingFriends: item.startingFriends,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/endings', optionalAuthMiddleware, async (req, res, next) => {
    try {
      const locale = resolveRequestLocale(req);
      const em = getEm();
      const endings = await em.find(Ending, {}, { orderBy: { id: 'asc' } });

      let unlockedIds = new Set<number>();
      if (req.identity) {
        const unlocked = await em.find(
          UserEnding,
          { user: req.identity.userId },
          { fields: ['ending'] },
        );
        unlockedIds = new Set(unlocked.map((row) => row.ending.id));
      }

      res.json({
        endings: endings.map((item) => ({
          code: item.code,
          title: resolveLocalizedText(item.title, locale),
          description: resolveLocalizedText(item.description, locale),
          category: item.category,
          unlocked: unlockedIds.has(item.id),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
