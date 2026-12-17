import { Entity, PrimaryKey, Property, Unique } from '@mikro-orm/core';
import type { EndingCategory } from '../types/game';
import type { LocalizedText } from '../types/i18n';

@Entity({ tableName: 'endings' })
export class Ending {
  @PrimaryKey()
  id!: number;

  @Property({ length: 50 })
  @Unique()
  code!: string;

  @Property({ type: 'jsonb' })
  title!: LocalizedText;

  @Property({ type: 'jsonb' })
  description!: LocalizedText;

  @Property({ length: 16 })
  category!: EndingCategory;
}
