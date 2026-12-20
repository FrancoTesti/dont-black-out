import { Router } from 'express';
import { z } from 'zod';
import { createRateLimiter } from '../security/auth';
import { HttpError } from '../shared/http-error';
import { ttsService } from '../services/tts.service';

const ttsInputSchema = z.object({
  text: z.string().trim().min(1).max(400),
  lang: z.enum(['es', 'en']).default('es'),
  npcId: z.string().trim().min(1).max(40).default('santi'),
});

export function createTtsRouter(): Router {
  const router = Router();
  const limiter = createRateLimiter(60_000, 90);

  router.get('/status', (_req, res) => {
    res.json(ttsService.getStatus());
  });

  const handleSynthesize = async (
    raw: unknown,
    res: Parameters<Parameters<typeof router.get>[1]>[1],
    next: Parameters<Parameters<typeof router.get>[1]>[2],
  ) => {
    try {
      const parsed = ttsInputSchema.safeParse(raw);
      if (!parsed.success) {
        next(new HttpError(400, 'Invalid TTS parameters', parsed.error.flatten()));
        return;
      }

      if (!ttsService.getStatus().ready) {
        next(new HttpError(503, 'TTS engine not ready'));
        return;
      }

      const wav = await ttsService.synthesize(
        parsed.data.text,
        parsed.data.lang,
        parsed.data.npcId,
      );
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(wav);
    } catch (err) {
      next(err);
    }
  };

  router.get('/', limiter, (req, res, next) => {
    void handleSynthesize(req.query, res, next);
  });

  router.post('/', limiter, (req, res, next) => {
    void handleSynthesize(req.body, res, next);
  });

  return router;
}
