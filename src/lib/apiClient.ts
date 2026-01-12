/**
 * Minimal fetch wrapper that includes cookies and attempts a single
 * refresh on 401 responses by calling the server `refreshAction`.
 *
 * It intentionally does not dispatch Redux actions; callers should handle
 * `AUTH_REFRESH_FAILED` errors to perform logout/UI flows.
 */
import { refreshAction } from '@/lib/auth/actions';

export class AuthRefreshError extends Error {}

export async function apiFetch(input: RequestInfo, init?: RequestInit): Promise<Response> {
  const opts: RequestInit = {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    },
    ...init,
  };

  let res = await fetch(input, opts);

  if (res.status !== 401) return res;

  // 401 -> try refresh once
  try {
    const refreshRes = await refreshAction();
    if (!refreshRes || !refreshRes.success) {
      throw new Error(refreshRes?.error || refreshRes?.message || 'Refresh failed');
    }

    // Retry original request once after successful refresh
    res = await fetch(input, opts);
    return res;
  } catch (err) {
    const e = new AuthRefreshError('AUTH_REFRESH_FAILED');
    (e as any).cause = err;
    throw e;
  }
}

export default apiFetch;
