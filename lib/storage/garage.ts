import type { ShelfEntry } from "../types";

// localStorage persistence — browser only. Guard every access.
const SHELF_KEY = "rts-garage-shelf";
const TOKEN_KEY = "rts-github-token";
const MAX_SHELF = 10;

function safeStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadShelf(): ShelfEntry[] {
  const ls = safeStorage();
  if (!ls) return [];
  try {
    return JSON.parse(ls.getItem(SHELF_KEY) ?? "[]") as ShelfEntry[];
  } catch {
    return [];
  }
}

export function saveToShelf(entry: ShelfEntry): ShelfEntry[] {
  const ls = safeStorage();
  const shelf = loadShelf().filter((e) => e.fullName !== entry.fullName);
  shelf.unshift(entry);
  const trimmed = shelf.slice(0, MAX_SHELF);
  ls?.setItem(SHELF_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function clearShelf(): void {
  safeStorage()?.removeItem(SHELF_KEY);
}

export function loadToken(): string {
  return safeStorage()?.getItem(TOKEN_KEY) ?? "";
}

export function saveToken(token: string): void {
  const ls = safeStorage();
  if (!ls) return;
  if (token) ls.setItem(TOKEN_KEY, token);
  else ls.removeItem(TOKEN_KEY);
}
