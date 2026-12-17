import type { EntityManager } from '@mikro-orm/postgresql';
import { User } from '../entities/User.entity';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';
import type { AuthAccount } from '../security/auth';
import { issueToken } from '../security/auth';
import { hashPassword, verifyPassword } from '../security/password';
import { HttpError } from '../shared/http-error';

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export class AuthService {
  constructor(private readonly getEm: () => EntityManager) {}

  async register(input: RegisterInput): Promise<{ user: PublicUser; token: string }> {
    const em = this.getEm();
    const existing = await em.findOne(User, {
      $or: [{ username: input.username }, { email: input.email }],
    });

    if (existing) {
      throw new HttpError(409, 'Username or email is already in use');
    }

    const user = em.create(User, {
      username: input.username,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await em.persist(user).flush();

    const token = issueToken(user.id, user.username, user.passwordHash);
    return { user: toPublicUser(user), token };
  }

  async login(input: LoginInput): Promise<{ user: PublicUser; token: string }> {
    const em = this.getEm();
    const normalized = input.identifier.toLowerCase();
    const user = await em.findOne(User, {
      $or: [{ email: normalized }, { username: input.identifier }],
    });

    if (!user) {
      throw new HttpError(401, 'Invalid credentials');
    }

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw new HttpError(401, 'Invalid credentials');
    }

    const token = issueToken(user.id, user.username, user.passwordHash);
    return { user: toPublicUser(user), token };
  }

  async loadAccount(userId: number): Promise<AuthAccount | null> {
    const em = this.getEm().fork();
    const user = await em.findOne(User, { id: userId });
    if (!user) return null;
    return {
      passwordHash: user.passwordHash,
      identity: { userId: user.id, username: user.username },
    };
  }

  async getProfile(userId: number): Promise<PublicUser> {
    const em = this.getEm();
    const user = await em.findOne(User, { id: userId });
    if (!user) throw new HttpError(404, 'User not found');
    return toPublicUser(user);
  }
}
