import { Entity, Index, ManyToOne, PrimaryKey, Property } from '@mikro-orm/core';
import type { ActionType, GameZone } from '../types/game';
import { NightRun } from './NightRun.entity';

@Entity({ tableName: 'turn_logs' })
@Index({ properties: ['actionCode', 'choiceCode'] })
export class TurnLog {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => NightRun, { deleteRule: 'cascade' })
  run!: NightRun;

  @Property()
  turnNumber!: number;

  @Property()
  minuteOfNight!: number;

  @Property({ length: 24 })
  actionType!: ActionType;

  @Property({ length: 60 })
  actionCode!: string;

  @Property({ length: 60, nullable: true })
  choiceCode?: string | null;

  @Property({ length: 32 })
  zone!: GameZone;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
