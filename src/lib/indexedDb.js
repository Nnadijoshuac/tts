// src/lib/indexedDb.js

const DB_NAME = 'serenity-tts-db';
const DB_VERSION = 2;
const PDF_STORE_NAME = 'pdf-content';
const COVER_STORE_NAME = 'cover-images'; // New store name

let db = null;

function openDb() {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(PDF_STORE_NAME)) {
        database.createObjectStore(PDF_STORE_NAME, { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains(COVER_STORE_NAME)) { // Create new store
        database.createObjectStore(COVER_STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };

    request.onerror = (event) => {
      console.error('IndexedDB error:', event.target.errorCode);
      reject(event.target.errorCode);
    };
  });
}

export async function storePdfContent(id, pdfData) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([PDF_STORE_NAME], 'readwrite');
    const store = transaction.objectStore(PDF_STORE_NAME);
    const request = store.put({ id, data: pdfData });

    request.onsuccess = () => resolve();
    request.onerror = (event) => reject(event.target.errorCode);
  });
}

export async function getPdfContent(id) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([PDF_STORE_NAME], 'readonly');
    const store = transaction.objectStore(PDF_STORE_NAME);
    const request = store.get(id);

    request.onsuccess = (event) => resolve(event.target.result ? event.target.result.data : null);
    request.onerror = (event) => reject(event.target.errorCode);
  });
}

export async function deletePdfContent(id) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([PDF_STORE_NAME], 'readwrite');
    const store = transaction.objectStore(PDF_STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = (event) => reject(event.target.errorCode);
  });
}

// New functions for cover images
export async function storeCoverImage(id, coverData) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([COVER_STORE_NAME], 'readwrite');
    const store = transaction.objectStore(COVER_STORE_NAME);
    const request = store.put({ id, data: coverData });

    request.onsuccess = () => resolve();
    request.onerror = (event) => reject(event.target.errorCode);
  });
}

export async function getCoverImage(id) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([COVER_STORE_NAME], 'readonly');
    const store = transaction.objectStore(COVER_STORE_NAME);
    const request = store.get(id);

    request.onsuccess = (event) => resolve(event.target.result ? event.target.result.data : null);
    request.onerror = (event) => reject(event.target.errorCode);
  });
}

export async function deleteCoverImage(id) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([COVER_STORE_NAME], 'readwrite');
    const store = transaction.objectStore(COVER_STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = (event) => reject(event.target.errorCode);
  });
}
