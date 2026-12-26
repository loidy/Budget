'use client';

import { useEffect } from 'react';
import { clearOfflineSnapshot } from '../lib/offlineStore';

export function ClearOfflineSnapshot() {
  useEffect(() => {
    void clearOfflineSnapshot().catch((error) => {
      console.error('Failed to clear offline snapshot', error);
    });
  }, []);

  return null;
}
