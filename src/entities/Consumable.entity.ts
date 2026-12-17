import { Entity, PrimaryKey, Property, Unique } from '@mikro-orm/core';
import type { GameZone } from '../types/game';
import type { LocalizedText } from '../types/i18n';

@Entity({ tableName: 'consumables' })
export class Consumable {
  @PrimaryKey()
  id!: number;

  @Property({ length: 40 })
  @Unique()
  code!: string;

  @Property({ type: 'jsonb' })
  name!: LocalizedText;

  @Property({ type: 'jsonb' })
  description!: LocalizedText;

  @Property({ type: 'jsonb' })
  zones!: GameZone[];

  @Property()
  minutes!: number;

  @Property()
  pregameCost!: number;

  @Property()
  clubCost!: number;

  @Property()
  alcoholDelta!: number;

  @Property()
  hypeDelta!: number;

  @Property()
  bladderDelta!: number;

  @Property()
  energyDelta!: number;

  @Property({ type: 'double' })
  friendChance: number = 0;

  @Property()
  isDrink: boolean = false;
}
