import { openDB } from "idb";

const DB_NAME = "fisio-offline";
const STORE = "queue";

export type QueuedRequest = {
  id?: number;
  url: string;
  method: string;
  body: unknown;
  headers: Record<string, string>;
  createdAt: string;
};

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
      }
    }
  });
}

export async function queueRequest(request: Omit<QueuedRequest, "createdAt" | "id">) {
  const db = await getDb();
  await db.add(STORE, {
    ...request,
    createdAt: new Date().toISOString()
  });
}

export async function flushQueue() {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return;
  }

  const db = await getDb();
  const all = await db.getAll(STORE);

  for (const item of all) {
    try {
      const response = await fetch(item.url, {
        method: item.method,
        headers: item.headers,
        body: JSON.stringify(item.body)
      });
      if (response.ok) {
        await db.delete(STORE, item.id!);
      }
    } catch {
      return;
    }
  }
}
