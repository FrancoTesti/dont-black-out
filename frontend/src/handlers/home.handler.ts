import { getHealth } from '@/services/health.service';

export type ApiStatus = 'checking' | 'online' | 'offline';

export async function handleCheckHealth(signal?: AbortSignal): Promise<ApiStatus> {
  try {
    const res = await getHealth(signal);
    return res.status === 'ok' ? 'online' : 'offline';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return 'offline';
  }
}
