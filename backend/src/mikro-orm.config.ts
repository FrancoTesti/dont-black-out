import 'dotenv/config';
import { EntityCaseNamingStrategy } from '@mikro-orm/core';
import { defineConfig } from '@mikro-orm/postgresql';
import { Archetype } from './entities/Archetype.entity';
import { Consumable } from './entities/Consumable.entity';
import { Ending } from './entities/Ending.entity';
import { GameEvent } from './entities/GameEvent.entity';
import { NightRun } from './entities/NightRun.entity';
import { TurnLog } from './entities/TurnLog.entity';
import { User } from './entities/User.entity';
import { UserEnding } from './entities/UserEnding.entity';

export const dbSsl = process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false };

export function withSchema(schema: string) {
  if (!/^[a-z][a-z0-9_]{0,62}$/.test(schema)) {
    throw new Error('Invalid database schema name');
  }

  return {
    schema,
    pool: {
      min: 0,
      max: 10,
      afterCreate: (
        connection: { query: (sql: string, cb: (error: Error | null) => void) => void },
        done: (error: Error | null, connection: unknown) => void,
      ) => {
        connection.query(`SET search_path TO "${schema}", public`, (error) =>
          done(error, connection),
        );
      },
    },
  };
}

export default defineConfig({
  entities: [User, Archetype, Consumable, GameEvent, Ending, NightRun, TurnLog, UserEnding],
  clientUrl:
    process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:5433/dont_black_out',
  driverOptions: { connection: { ssl: dbSsl } },
  pool: { min: 0, max: 10 },
  ...(process.env.DB_SCHEMA ? withSchema(process.env.DB_SCHEMA) : {}),
  namingStrategy: EntityCaseNamingStrategy,
  debug: process.env.DB_DEBUG === 'true',
  allowGlobalContext: false,
});
