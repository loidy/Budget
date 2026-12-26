'use client';

import { useEffect } from 'react';
import { saveOfflineSnapshot } from '../lib/offlineStore';
import type { House, SessionUser } from '../types';

export function SnapshotWriter({ user, houses }: { user: SessionUser; houses: House[] }) {
  useEffect(() => {
    void saveOfflineSnapshot({
      user,
      houses,
      savedAt: new Date().toISOString(),
    }).catch((error) => {
      console.error('Failed to save offline snapshot', error);
    });
  }, [user, houses]);

  return null;
}
