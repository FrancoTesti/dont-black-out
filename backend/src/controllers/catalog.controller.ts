import type { NextFunction, Request, Response } from 'express';
import type { CatalogService } from '../services/catalog.service';
import { resolveRequestLocale } from '../shared/locale';

export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  getArchetypes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const locale = resolveRequestLocale(req);
      const archetypes = await this.catalogService.getArchetypes(locale);
      res.json({ archetypes });
    } catch (err) {
      next(err);
    }
  };

  getEndings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const locale = resolveRequestLocale(req);
      const endings = await this.catalogService.getEndings(locale, req.identity?.userId);
      res.json({ endings });
    } catch (err) {
      next(err);
    }
  };
}
