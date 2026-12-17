import type { NextFunction, Request, Response } from 'express';
import { loginSchema, registerSchema } from '../schemas/auth.schema';
import {
  clearSessionCookie,
  extractToken,
  type RevocationList,
  setSessionCookie,
  verifyToken,
} from '../security/auth';
import type { AuthService } from '../services/auth.service';
import { HttpError } from '../shared/http-error';

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly revocations: RevocationList,
  ) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = registerSchema.parse(req.body);
      const { user, token } = await this.authService.register(input);
      setSessionCookie(res, token);
      res.status(201).json({ user });
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = loginSchema.parse(req.body);
      const { user, token } = await this.authService.login(input);
      setSessionCookie(res, token);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };

  logout = (req: Request, res: Response): void => {
    const token = extractToken(req);
    if (token) {
      const payload = verifyToken(token);
      if (payload) {
        this.revocations.revoke(token, payload.exp);
      }
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  };

  me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.identity) {
        throw new HttpError(401, 'Session expired');
      }
      const user = await this.authService.getProfile(req.identity.userId);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };
}
