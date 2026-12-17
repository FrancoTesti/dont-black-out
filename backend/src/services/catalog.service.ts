import type { EntityManager } from '@mikro-orm/postgresql';
import { Archetype } from '../entities/Archetype.entity';
import { Ending } from '../entities/Ending.entity';
import { UserEnding } from '../entities/UserEnding.entity';
import { type Locale, resolveLocalizedText } from '../types/i18n';

export class CatalogService {
  constructor(private readonly getEm: () => EntityManager) {}

  async getArchetypes(locale: Locale) {
    const archetypes = await this.getEm().find(Archetype, {}, { orderBy: { id: 'asc' } });
    return archetypes.map((item) => ({
      code: item.code,
      name: resolveLocalizedText(item.name, locale),
      description: resolveLocalizedText(item.description, locale),
      startingCash: item.startingCash,
      startingEnergy: item.startingEnergy,
      startingHype: item.startingHype,
      startingFriends: item.startingFriends,
    }));
  }

  async getEndings(locale: Locale, userId?: number) {
    const em = this.getEm();
    const endings = await em.find(Ending, {}, { orderBy: { id: 'asc' } });

    let unlockedIds = new Set<number>();
    if (userId) {
      const unlocked = await em.find(UserEnding, { user: userId }, { fields: ['ending'] });
      unlockedIds = new Set(unlocked.map((row) => row.ending.id));
    }

    return endings.map((item) => ({
      code: item.code,
      title: resolveLocalizedText(item.title, locale),
      description: resolveLocalizedText(item.description, locale),
      category: item.category,
      unlocked: unlockedIds.has(item.id),
    }));
  }
}
