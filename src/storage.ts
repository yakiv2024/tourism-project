export const STORAGE_PREFIX = 'tourism-project';
export const FAVORITES_KEY = `${STORAGE_PREFIX}:favorites:v1`;
export const PLAN_KEY = `${STORAGE_PREFIX}:plan:v1`;
export const THEME_KEY = `${STORAGE_PREFIX}:theme:v1`;
 
export const THEMES = ['system', 'light', 'dark'] as const;
 
export type Theme = (typeof THEMES)[number];
 
export const DEFAULT_THEME: Theme = 'system';
 
function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
 
export function isTheme(value: unknown): value is Theme {
    return THEMES.some((theme) => theme === value);
}
 
function parseStringArray(text: string | null): string[] {
    if (text === null) {
        return [];
    }
    try {
        const data: unknown = JSON.parse(text);
        return isStringArray(data) ? data : [];
    } catch {
        return [];
    }
}
 
export function parseFavorites(text: string | null): ReadonlySet<string> {
    return new Set(parseStringArray(text));
}
 
export function serializeFavorites(ids: ReadonlySet<string>): string {
    return JSON.stringify([...ids].toSorted());
}
 
export function parsePlan(text: string | null): readonly string[] {
    return [...new Set(parseStringArray(text))];
}
 
export function serializePlan(ids: readonly string[]): string {
    return JSON.stringify([...new Set(ids)]);
}
 
export function parseTheme(text: string | null): Theme {
    return isTheme(text) ? text : DEFAULT_THEME;
}
 
export function getLocalStorage(): Storage | null {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}
 
export function readItem(storage: Storage | null, key: string): string | null {
    if (storage === null) {
        return null;
    }
    try {
        return storage.getItem(key);
    } catch {
        return null;
    }
}
 
export function writeItem(storage: Storage | null, key: string, value: string): boolean {
    if (storage === null) {
        return false;
    }
    try {
        storage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}
 
export function loadFavorites(storage: Storage | null): ReadonlySet<string> {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}
 
export function saveFavorites(storage: Storage | null, ids: ReadonlySet<string>): boolean {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}
 
export function loadPlan(storage: Storage | null): readonly string[] {
    return parsePlan(readItem(storage, PLAN_KEY));
}
 
export function savePlan(storage: Storage | null, ids: readonly string[]): boolean {
    return writeItem(storage, PLAN_KEY, serializePlan(ids));
}
 
export function loadTheme(storage: Storage | null): Theme {
    return parseTheme(readItem(storage, THEME_KEY));
}
 
export function saveTheme(storage: Storage | null, theme: Theme): boolean {
    return writeItem(storage, THEME_KEY, theme);
}
 