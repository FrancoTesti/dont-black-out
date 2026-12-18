import type { NextFunction, Request, Response } from 'express';
import {
  actionSchema,
  choosePlanSchema,
  createRunSchema,
  eventChoiceSchema,
  goToClubSchema,
  moveSchema,
  npcTalkSchema,
  runIdParamSchema,
  shareDrinkSchema,
} from '../schemas/game.schema';
import type { CallerContext, GameService } from '../services/game.service';
import { resolveRequestLocale } from '../shared/locale';

function readCaller(req: Request): CallerContext {
  const rawGuest = req.headers['x-guest-token'];
  const guestToken = typeof rawGuest === 'string' && rawGuest.trim() ? rawGuest.trim() : undefined;
  return {
    userId: req.identity?.userId,
    guestToken,
  };
}

export class GameController {
  constructor(private readonly gameService: GameService) {}

  createRun = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { archetypeCode } = createRunSchema.parse(req.body);
      const locale = resolveRequestLocale(req);
      const result = await this.gameService.createRun(archetypeCode, readCaller(req), locale);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  getRun = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.getRun(runId, readCaller(req), locale);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  move = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const { zone } = moveSchema.parse(req.body);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.move(runId, zone, readCaller(req), locale);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  choosePlan = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const { plan } = choosePlanSchema.parse(req.body);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.choosePlan(runId, plan, readCaller(req), locale);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  pickupId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.pickupId(runId, readCaller(req), locale);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  buyTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.buyTicket(runId, readCaller(req), locale);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  boardCombi = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.boardCombi(runId, readCaller(req), locale);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  exitCombi = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.exitCombi(runId, readCaller(req), locale);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  shareDrink = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const { npcId, drinkCode } = shareDrinkSchema.parse(req.body);
      const locale = resolveRequestLocale(req);
      const result = await this.gameService.shareDrink(
        runId,
        npcId,
        drinkCode,
        readCaller(req),
        locale,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  goToClub = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const parsed = goToClubSchema.parse(req.body ?? {});
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.goToClub(runId, readCaller(req), locale, parsed.busChoice);
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  performAction = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const { consumableCode, mixRatio, pace, drinkFraction } = actionSchema.parse(req.body);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.performAction(
        runId,
        consumableCode,
        readCaller(req),
        locale,
        mixRatio,
        pace,
        drinkFraction,
      );
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  talkToNpc = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const { npcId, topic, subtopic } = npcTalkSchema.parse(req.body);
      const locale = resolveRequestLocale(req);
      const result = await this.gameService.talkToNpc(
        runId,
        npcId,
        topic,
        readCaller(req),
        locale,
        subtopic,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  resolveEventChoice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const { choiceCode } = eventChoiceSchema.parse(req.body);
      const locale = resolveRequestLocale(req);
      const run = await this.gameService.resolveEventChoice(
        runId,
        choiceCode,
        readCaller(req),
        locale,
      );
      res.json({ run });
    } catch (err) {
      next(err);
    }
  };

  getSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const runId = runIdParamSchema.parse(req.params.id);
      const locale = resolveRequestLocale(req);
      const summary = await this.gameService.getSummary(runId, readCaller(req), locale);
      res.json(summary);
    } catch (err) {
      next(err);
    }
  };

  getLeaderboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const locale = resolveRequestLocale(req);
      const entries = await this.gameService.getLeaderboard(locale);
      res.json({ leaderboard: entries });
    } catch (err) {
      next(err);
    }
  };
}
