import { Entity, ManyToOne, PrimaryKey, Property, Unique } from '@mikro-orm/core';
import { Ending } from './Ending.entity';
import { User } from './User.entity';

@Entity({ tableName: 'user_endings' })
@Unique({ properties: ['user', 'ending'] })
export class UserEnding {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User, { deleteRule: 'cascade' })
  user!: User;

  @ManyToOne(() => Ending, { deleteRule: 'cascade' })
  ending!: Ending;

  @Property({ onCreate: () => new Date() })
  unlockedAt: Date = new Date();
}
