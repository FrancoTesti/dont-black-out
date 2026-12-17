import type { HealthResponse } from '@/types/api';
import { api } from './api';

export function getHealth(signal?: AbortSignal) {
  return api<HealthResponse>('/health', 'GET', undefined, { signal });
}
