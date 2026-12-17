import { Entity, PrimaryKey, Property, Unique } from '@mikro-orm/core';
import type { EventChoice, GameZone, NightPhase } from '../types/game';
import type { LocalizedText } from '../types/i18n';

@Entity({ tableName: 'game_events' })
export class GameEvent {
  @PrimaryKey()
  id!: number;

  @Property({ length: 60 })
  @Unique()
  code!: string;

  @Property({ type: 'jsonb' })
  title!: LocalizedText;

  @Property({ type: 'jsonb' })
  description!: LocalizedText;

  @Property({ type: 'jsonb' })
  phases!: NightPhase[];

  @Property({ type: 'jsonb' })
  zones!: GameZone[];

  @Property()
  minAlcohol: number = 0;

  @Property()
  maxAlcohol: number = 100;

  @Property()
  minMinute: number = 0;

  @Property()
  maxMinute: number = 480;

  @Property()
  weight: number = 10;

  @Property({ type: 'jsonb' })
  choices!: EventChoice[];
}
