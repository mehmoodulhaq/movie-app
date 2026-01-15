'use client';

import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { listSessions, revokeSession } from '@/store/slices/authSlice';

export default function Sessions() {
  const dispatch = useAppDispatch();
  const { sessions, sessionsLoading, sessionsError } = useAppSelector((s) => s.auth as any);

  useEffect(() => {
    dispatch(listSessions());
  }, [dispatch]);

  return (
    <div className="card p-4">
      <h2 className="h3 mb-2">Active Sessions</h2>
      {sessionsLoading && <p>Loading sessions...</p>}
      {sessionsError && <p className="text-error-500">{sessionsError}</p>}
      {!sessionsLoading && sessions?.length === 0 && <p>No active sessions</p>}
      <ul className="space-y-2 mt-3">
        {sessions?.map((s: any) => (
          <li key={s.id} className="flex items-center justify-between">
            <div>
              <div className="text-sm">Session created: {new Date(s.createdAt).toLocaleString()}</div>
              <div className="text-xs text-neutral-400">Expires: {new Date(s.expiresAt).toLocaleString()}</div>
              {s.revoked && <div className="text-xs text-error-500">Revoked</div>}
            </div>
            <div>
              {!s.revoked && (
                <button
                  className="btn-sm btn-outline"
                  onClick={() => dispatch(revokeSession({ id: s.id }))}
                >
                  Revoke
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
