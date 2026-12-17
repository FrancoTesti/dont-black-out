import type { PublicUser } from '@/types/api';
import { api } from './api';

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export function registerUser(payload: RegisterPayload) {
  return api<{ user: PublicUser }>('/auth/register', 'POST', payload);
}

export function loginUser(payload: LoginPayload) {
  return api<{ user: PublicUser }>('/auth/login', 'POST', payload);
}

export function logoutUser() {
  return api<{ ok: boolean }>('/auth/logout', 'POST');
}

export function getCurrentUser() {
  return api<{ user: PublicUser }>('/auth/me');
}
