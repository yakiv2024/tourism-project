import { FAVORITES_KEY } from './storage.js';
 
export const STORAGE_FAILED_MESSAGE =
    'Не вдалося зберегти вибране в браузері: після перезавантаження сторінки воно зникне.';
 
export function toggleFavorite(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
    const next = new Set(ids);
    if (next.has(id)) {
        next.delete(id);
    } else {
        next.add(id);
    }
    return next;
}
 
export function isFavoritesChange(key: string | null): boolean {
    return key === null || key === FAVORITES_KEY;
}
 