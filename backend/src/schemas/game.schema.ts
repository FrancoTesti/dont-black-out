import { z } from 'zod';

const GAME_ZONES = [
  'living_room',
  'kitchen',
  'pregame_restroom',
  'pregame_patio',
  'dance_floor',
  'bar',
  'club_restroom',
  'club_patio',
  'food_stand',
] as const;

export const createRunSchema = z
  .object({
    archetypeCode: z.string().trim().min(1).max(40),
  })
  .strict();

export const moveSchema = z
  .object({
    zone: z.enum(GAME_ZONES),
  })
  .strict();

export const actionSchema = z
  .object({
    consumableCode: z.string().trim().min(1).max(40),
    mixRatio: z.number().int().min(0).max(100).optional(),
    pace: z.enum(['slow', 'normal', 'fast']).optional(),
  })
  .strict();

export const eventChoiceSchema = z
  .object({
    choiceCode: z.string().trim().min(1).max(60),
  })
  .strict();

export const runIdParamSchema = z.coerce.number().int().positive();
