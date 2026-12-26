'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { PWA_CACHE_NAME, PWA_OFFLINE_URL } from '../lib/pwa';

async function cacheOfflineShell() {
  if (!navigator.onLine || !('caches' in window)) return;

  const response = await fetch(PWA_OFFLINE_URL, { cache: 'reload', credentials: 'same-origin' });
  if (!response.ok) return;

  const cache = await caches.open(PWA_CACHE_NAME);
  await cache.put(PWA_OFFLINE_URL, response.clone());

  const html = await response.text();
  const assetUrls = new Set<string>();
  for (const match of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
    assetUrls.add(match[1]);
  }
  await Promise.all(
    [...assetUrls].map(async (url) => {
      try {
        await cache.add(url);
      } catch {
        // A missing chunk should not block the rest of the shell cache.
      }
    })
  );
}

export function PwaRegister() {
  const locale = useLocale();
  const router = useRouter();

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;

    let cancelled = false;

    const register = async () => {
      try {
        await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        });
        if (!cancelled) await cacheOfflineShell();
      } catch (error) {
        console.error('Failed to register the service worker', error);
      }
    };

    void register();
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    const onOnline = () => {
      if (document.documentElement.dataset.offlineShell === '1') {
        window.location.assign('/');
        return;
      }
      router.refresh();
    };

    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [router]);

  return null;
}
