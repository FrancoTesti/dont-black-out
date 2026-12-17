import { Entity, PrimaryKey, Property, Unique } from '@mikro-orm/core';
import type { LocalizedText } from '../types/i18n';

@Entity({ tableName: 'archetypes' })
export class Archetype {
  @PrimaryKey()
  id!: number;

  @Property({ length: 40 })
  @Unique()
  code!: string;

  @Property({ type: 'jsonb' })
  name!: LocalizedText;

  @Property({ type: 'jsonb' })
  description!: LocalizedText;

  @Property()
  startingCash!: number;

  @Property()
  startingEnergy!: number;

  @Property()
  startingHype!: number;

  @Property()
  startingFriends!: number;

  @Property({ type: 'double' })
  alcoholMultiplier: number = 1;

  @Property({ type: 'double' })
  hypeMultiplier: number = 1;

  @Property({ type: 'double' })
  recoveryMultiplier: number = 1;

  @Property({ type: 'double' })
  bladderMultiplier: number = 1;

  @Property({ type: 'double' })
  friendBonusChance: number = 0;

  @Property()
  deescalateBonus: boolean = false;
}
