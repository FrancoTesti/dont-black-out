import {
  getCurrentUser,
  type LoginPayload,
  loginUser,
  logoutUser,
  type RegisterPayload,
  registerUser,
} from '@/services/auth.service';
import type { PublicUser } from '@/types/api';

export async function handleLoadSession(): Promise<PublicUser | null> {
  try {
    const { user } = await getCurrentUser();
    return user;
  } catch {
    return null;
  }
}

export async function handleRegister(payload: RegisterPayload): Promise<PublicUser> {
  const { user } = await registerUser(payload);
  return user;
}

export async function handleLogin(payload: LoginPayload): Promise<PublicUser> {
  const { user } = await loginUser(payload);
  return user;
}

export async function handleLogout(): Promise<void> {
  await logoutUser();
}
