import { z } from 'zod';

const GAME_ZONES = [
  'bedroom',
  'living_room',
  'kitchen',
  'pregame_restroom',
  'pregame_patio',
  'combi',
  'club_entrance',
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
    drinkFraction: z.number().min(0.05).max(1).optional(),
  })
  .strict();

export const eventChoiceSchema = z
  .object({
    choiceCode: z.string().trim().min(1).max(60),
  })
  .strict();

export const choosePlanSchema = z
  .object({
    plan: z.enum(['pregame_friends', 'direct_friends', 'direct_solo', 'friends', 'solo']),
  })
  .strict();

const NPC_SUBTOPICS = [
  'uni_career',
  'uni_exams',
  'uni_future',
  'uni_mock',
  'fb_match',
  'fb_argentina',
  'fb_f5',
  'fb_mock',
  'sch_trip',
  'sch_teachers',
  'sch_nostalgia',
  'sch_mock',
  'mus_dj',
  'mus_taste',
  'mus_dance',
  'mus_mock',
  'vibe_compliment',
  'vibe_joke',
  'vibe_toast',
  'rude_direct',
] as const;

export const npcTalkSchema = z
  .object({
    npcId: z.string().trim().min(1).max(40),
    topic: z.enum(['football', 'university', 'school', 'music', 'vibe', 'rude']),
    subtopic: z.enum(NPC_SUBTOPICS).optional(),
  })
  .strict();

export const shareDrinkSchema = z
  .object({
    npcId: z.string().trim().min(1).max(40),
    drinkCode: z.string().trim().min(1).max(40),
  })
  .strict();

export const goToClubSchema = z
  .object({
    busChoice: z.enum(['chat', 'drink', 'rest']).optional(),
  })
  .strict();

export const runIdParamSchema = z.coerce.number().int().positive();
