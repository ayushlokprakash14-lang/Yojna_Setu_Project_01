import type { StoredDocument } from '../types';

const DB_NAME = 'yojnasetu_document_vault';
const DB_VERSION = 1;
const STORE_NAME = 'documents';
const FALLBACK_KEY = 'yojnasetu_vault_fallback_v1';

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readFallback(): StoredDocument[] {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as StoredDocument[]) : [];
  } catch {
    return [];
  }
}

function writeFallback(docs: StoredDocument[]): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(docs));
  } catch {
    // Ignore quota errors in fallback mode
  }
}

export async function getAllStoredDocuments(): Promise<StoredDocument[]> {
  try {
    const db = await openVaultDB();
    return await new Promise<StoredDocument[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const docs = (req.result as StoredDocument[]) || [];
        docs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
        resolve(docs);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readFallback();
  }
}

export async function saveStoredDocument(doc: StoredDocument): Promise<void> {
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(doc);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const existing = readFallback().filter((item) => item.id !== doc.id);
    writeFallback([doc, ...existing]);
  }
}

export async function deleteStoredDocument(id: string): Promise<void> {
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const existing = readFallback().filter((item) => item.id !== id);
    writeFallback(existing);
  }
}

export async function clearAllStoredDocuments(): Promise<void> {
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // fallback handled below
  }
  try {
    localStorage.removeItem(FALLBACK_KEY);
  } catch {
    // ignore
  }
}
