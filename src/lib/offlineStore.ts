import type { House, SessionUser } from '../types';

const DB_NAME = 'budget-offline';
const DB_VERSION = 1;
const STORE_NAME = 'snapshot';
const RECORD_KEY = 'current';

export interface OfflineSnapshot {
  user: SessionUser;
  houses: House[];
  savedAt: string;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open offline store'));
  });
}

function runStore<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const request = work(tx.objectStore(STORE_NAME));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('Offline store request failed'));
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
          db.close();
          reject(tx.error ?? new Error('Offline store transaction failed'));
        };
      })
  );
}

export async function saveOfflineSnapshot(snapshot: OfflineSnapshot): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  await runStore('readwrite', (store) => store.put(snapshot, RECORD_KEY));
}

export async function loadOfflineSnapshot(): Promise<OfflineSnapshot | null> {
  if (typeof indexedDB === 'undefined') return null;
  const value = await runStore<OfflineSnapshot | undefined>('readonly', (store) =>
    store.get(RECORD_KEY)
  );
  return value ?? null;
}

export async function clearOfflineSnapshot(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  await runStore('readwrite', (store) => store.delete(RECORD_KEY));
}
