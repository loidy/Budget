'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface ReadOnlyContextValue {
  readOnly: boolean;
  offlineShell: boolean;
}

const ReadOnlyContext = createContext<ReadOnlyContextValue>({
  readOnly: false,
  offlineShell: false,
});

export function ReadOnlyProvider({
  forceReadOnly = false,
  offlineShell = false,
  children,
}: {
  forceReadOnly?: boolean;
  offlineShell?: boolean;
  children: React.ReactNode;
}) {
  const [browserOffline, setBrowserOffline] = useState(false);

  useEffect(() => {
    const sync = () => setBrowserOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  const value = useMemo(
    () => ({
      readOnly: forceReadOnly || browserOffline,
      offlineShell,
    }),
    [forceReadOnly, browserOffline, offlineShell]
  );

  return <ReadOnlyContext.Provider value={value}>{children}</ReadOnlyContext.Provider>;
}

export function useReadOnly(): boolean {
  return useContext(ReadOnlyContext).readOnly;
}

export function useOfflineShell(): boolean {
  return useContext(ReadOnlyContext).offlineShell;
}
