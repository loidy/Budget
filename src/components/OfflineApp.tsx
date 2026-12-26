'use client';

import { useEffect, useState } from 'react';
import { LineChart, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { loadOfflineSnapshot, type OfflineSnapshot } from '../lib/offlineStore';
import { parseAppSearchParams } from '../lib/catalogView';
import { formatMonthKey } from '../utils/formatters';
import { BudgetApp } from './BudgetApp';
import { EmptyState } from './EmptyState';
import { OfflineBanner } from './OfflineBanner';
import { ReadOnlyProvider } from './ReadOnlyProvider';

export function OfflineApp() {
  const t = useTranslations('offline');
  const [snapshot, setSnapshot] = useState<OfflineSnapshot | null | undefined>(undefined);

  useEffect(() => {
    document.documentElement.dataset.offlineShell = '1';
    return () => {
      delete document.documentElement.dataset.offlineShell;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadOfflineSnapshot()
      .then((value) => {
        if (!cancelled) setSnapshot(value);
      })
      .catch((error) => {
        console.error('Failed to load offline snapshot', error);
        if (!cancelled) setSnapshot(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (snapshot === undefined) {
    return (
      <ReadOnlyProvider forceReadOnly offlineShell>
        <div className="min-h-screen bg-slate-100/70 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      </ReadOnlyProvider>
    );
  }

  if (!snapshot) {
    return (
      <ReadOnlyProvider forceReadOnly offlineShell>
        <OfflineBanner />
        <main className="min-h-screen bg-slate-100/70 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mx-auto mb-4">
              <LineChart className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">{t('noDataTitle')}</h1>
            <p className="text-sm text-slate-500 mt-2">{t('noDataLead')}</p>
          </div>
        </main>
      </ReadOnlyProvider>
    );
  }

  const today = new Date();
  const search = typeof window === 'undefined' ? '' : window.location.search;
  const parsed = parseAppSearchParams(new URLSearchParams(search), snapshot.houses);

  return (
    <ReadOnlyProvider forceReadOnly offlineShell>
      {snapshot.houses.length === 0 ? (
        <EmptyState user={snapshot.user} savedAt={snapshot.savedAt} />
      ) : (
        <BudgetApp
          user={snapshot.user}
          houses={snapshot.houses}
          initialMonthKey={formatMonthKey(today.getFullYear(), today.getMonth() + 1)}
          initialDay={today.getDate()}
          initialHouseId={parsed.houseId}
          initialTab={parsed.tab}
          initialCatalogView={parsed.catalogView}
          savedAt={snapshot.savedAt}
        />
      )}
    </ReadOnlyProvider>
  );
}
