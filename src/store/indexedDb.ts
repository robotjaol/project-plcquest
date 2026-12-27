import type { LearnerProgress } from '../types/plc';

const DB_NAME = 'plc_quest_academy_v1';
const DB_VERSION = 1;
const STORE_NAME = 'progress';
const KEY = 'learner_main';
const FALLBACK_LS_KEY = 'plc_quest_progress_fallback';

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadProgressFromIdb(): Promise<LearnerProgress | null> {
  try {
    const db = await openDb();
    if (db) {
      const data = await new Promise<LearnerProgress | null>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(KEY);
        req.onsuccess = () => resolve((req.result as LearnerProgress) ?? null);
        req.onerror = () => resolve(null);
      });
      if (data) return data;
    }
  } catch {
    // Fallback below
  }
  try {
    const raw = localStorage.getItem(FALLBACK_LS_KEY);
    return raw ? (JSON.parse(raw) as LearnerProgress) : null;
  } catch {
    return null;
  }
}

export async function saveProgressToIdb(progress: LearnerProgress): Promise<void> {
  try {
    localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
  try {
    const db = await openDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(progress, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Already backed up in localStorage
  }
}

export async function clearProgressStorage(): Promise<void> {
  try {
    localStorage.removeItem(FALLBACK_LS_KEY);
  } catch {
    // Ignore
  }
  try {
    const db = await openDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}
