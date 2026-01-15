'use server';

import { getCurrentUserAction, refreshAction } from './actions';

/**
 * Ensure a user is authenticated for Server Actions / Route Handlers.
 * - Returns the current user if access token is valid.
 * - Otherwise attempts a refresh (rotation) and returns the refreshed user.
 * - Returns null if neither succeeds.
 */
export async function ensureAuthenticated() {
  const user = await getCurrentUserAction();
  if (user) return user;

  const refreshRes = await refreshAction();
  if (refreshRes && refreshRes.success) {
    return refreshRes.user ?? null;
  }

  return null;
}

export default ensureAuthenticated;
