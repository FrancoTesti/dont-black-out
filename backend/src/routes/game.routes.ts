import { Router, type RequestHandler } from 'express';
import type { GameController } from '../controllers/game.controller';
import { createRateLimiter } from '../security/auth';

export function createGameRouter(
  controller: GameController,
  optionalAuthMiddleware: RequestHandler,
): Router {
  const router = Router();
  const createRunLimiter = createRateLimiter(15 * 60 * 1000, 60);

  router.post('/runs', createRunLimiter, optionalAuthMiddleware, controller.createRun);
  router.get('/runs/:id', optionalAuthMiddleware, controller.getRun);
  router.post('/runs/:id/move', optionalAuthMiddleware, controller.move);
  router.post('/runs/:id/plan', optionalAuthMiddleware, controller.choosePlan);
  router.post('/runs/:id/pickup-id', optionalAuthMiddleware, controller.pickupId);
  router.post('/runs/:id/buy-ticket', optionalAuthMiddleware, controller.buyTicket);
  router.post('/runs/:id/board-combi', optionalAuthMiddleware, controller.boardCombi);
  router.post('/runs/:id/exit-combi', optionalAuthMiddleware, controller.exitCombi);
  router.post('/runs/:id/share-drink', optionalAuthMiddleware, controller.shareDrink);
  router.post('/runs/:id/go-to-club', optionalAuthMiddleware, controller.goToClub);
  router.post('/runs/:id/action', optionalAuthMiddleware, controller.performAction);
  router.post('/runs/:id/npc-talk', optionalAuthMiddleware, controller.talkToNpc);
  router.post('/runs/:id/event-choice', optionalAuthMiddleware, controller.resolveEventChoice);
  router.get('/runs/:id/summary', optionalAuthMiddleware, controller.getSummary);
  router.get('/leaderboard', controller.getLeaderboard);

  return router;
}
