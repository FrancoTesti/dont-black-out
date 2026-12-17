import { Entity, ManyToOne, PrimaryKey, Property } from '@mikro-orm/core';
import type { GameZone, NightPhase, NightPlan, NpcRelationState, RunStatus } from '../types/game';
import { Archetype } from './Archetype.entity';
import { Ending } from './Ending.entity';
import { GameEvent } from './GameEvent.entity';
import { User } from './User.entity';

@Entity({ tableName: 'night_runs' })
export class NightRun {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User, { nullable: true, deleteRule: 'set null' })
  user?: User | null;

  @Property({ length: 64, nullable: true, hidden: true })
  guestTokenHash?: string | null;

  @ManyToOne(() => Archetype)
  archetype!: Archetype;

  @Property({ length: 16 })
  phase: NightPhase = 'pregame';

  @Property({ length: 32 })
  zone: GameZone = 'bedroom';

  @Property({ length: 24, default: 'pending' })
  plan: NightPlan = 'pending';

  @Property({ type: 'json', default: '{}' })
  npcRelations: Record<string, NpcRelationState> = {};

  @Property({ default: false })
  hasId: boolean = false;

  @Property({ default: false })
  hasTicket: boolean = false;

  @Property()
  minuteOfNight: number = 0;

  @Property()
  turnCount: number = 0;

  @Property()
  alcohol: number = 0;

  @Property()
  hype: number = 0;

  @Property()
  bladder: number = 10;

  @Property()
  energy: number = 100;

  @Property()
  cash: number = 0;

  @Property()
  friends: number = 0;

  @Property()
  score: number = 0;

  @Property({ length: 16 })
  status: RunStatus = 'active';

  @ManyToOne(() => GameEvent, { nullable: true, deleteRule: 'set null' })
  pendingEvent?: GameEvent | null;

  @ManyToOne(() => Ending, { nullable: true, deleteRule: 'set null' })
  ending?: Ending | null;

  @Property({ onCreate: () => new Date() })
  startedAt: Date = new Date();

  @Property({ nullable: true })
  endedAt?: Date | null;
}
