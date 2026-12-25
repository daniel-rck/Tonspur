import type { DBSchema } from "idb";
import { notifyMutation } from "./mutations.ts";
import { createDBOpener } from "./open.ts";

/**
 * Tonspur stores everything in one out-of-line key-value store. App data
 * (the movie pack incl. the user's YouTube links, and highscores) lives here
 * in IndexedDB — never in localStorage — per the web-base local-first rule.
 */
export interface AppSchema extends DBSchema {
  kv: { key: string; value: unknown };
}

export const getDB = createDBOpener<AppSchema>({
  // Never rename: a new name starts every user with an empty database.
  name: "tonspur",
  version: 1,
  upgrade(db, oldVersion) {
    // The migration ladder. Never edit a step that has shipped: bump `version`
    // and add a new `if (oldVersion < N)` below the last one.
    if (oldVersion < 1) db.createObjectStore("kv");
  },
});

/** Read a JSON-serialisable value by key. Returns undefined when absent. */
export async function getKV<T>(key: string): Promise<T | undefined> {
  const db = await getDB();
  return (await db.get("kv", key)) as T | undefined;
}

/** Write a value by key and notify subscribers. */
export async function setKV(key: string, value: unknown): Promise<void> {
  const db = await getDB();
  await db.put("kv", value, key);
  notifyMutation("kv");
}

export { notifyMutation } from "./mutations.ts";
