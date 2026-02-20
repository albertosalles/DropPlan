"use client";

import { useCallback } from "react";
import { get, set, del } from "idb-keyval";

// ─────────────────────────────────────────────────────────────
// useIndexedDB
//
// Thin async wrapper around the `idb-keyval` library.
// Provides typed load / save / remove operations backed by
// the browser's IndexedDB (default store).
//
// All operations are asynchronous and safe to call from
// React effects and event handlers.
// ─────────────────────────────────────────────────────────────

export function useIndexedDB() {
    /**
     * Load a value from IndexedDB.
     * Returns `undefined` if the key does not exist.
     */
    const load = useCallback(async <T>(key: string): Promise<T | undefined> => {
        try {
            return await get<T>(key);
        } catch (err) {
            console.error(`[useIndexedDB] Failed to load key "${key}":`, err);
            return undefined;
        }
    }, []);

    /**
     * Save a value to IndexedDB.
     */
    const save = useCallback(async <T>(key: string, value: T): Promise<void> => {
        try {
            await set(key, value);
        } catch (err) {
            console.error(`[useIndexedDB] Failed to save key "${key}":`, err);
        }
    }, []);

    /**
     * Remove a key from IndexedDB.
     */
    const remove = useCallback(async (key: string): Promise<void> => {
        try {
            await del(key);
        } catch (err) {
            console.error(`[useIndexedDB] Failed to remove key "${key}":`, err);
        }
    }, []);

    return { load, save, remove };
}
