'use client';

import { useLocale, useTranslations } from 'next-intl';
import { intlTag } from '../i18n/config';
import { useOfflineShell, useReadOnly } from './ReadOnlyProvider';

export function OfflineBanner({ savedAt }: { savedAt?: string | null }) {
  const readOnly = useReadOnly();
  const offlineShell = useOfflineShell();
  const t = useTranslations('offline');
  const locale = useLocale();

  if (!readOnly) return null;

  const savedLabel = savedAt
    ? t('savedAt', {
        time: new Intl.DateTimeFormat(intlTag(locale), {
          dateStyle: 'short',
          timeStyle: 'short',
        }).format(new Date(savedAt)),
      })
    : null;

  return (
    <div className="bg-amber-50 border-b border-amber-200" role="status">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-amber-900">
          {t('banner')}
          {savedLabel ? <span className="font-medium text-amber-800"> · {savedLabel}</span> : null}
        </p>
        {offlineShell ? (
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="shrink-0 px-2.5 py-1 text-xs font-semibold text-amber-900 bg-white border border-amber-300 rounded-md hover:bg-amber-100"
          >
            {t('retry')}
          </button>
        ) : null}
      </div>
    </div>
  );
}
