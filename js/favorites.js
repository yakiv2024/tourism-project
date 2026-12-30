import { FAVORITES_KEY } from './storage.js';
export const STORAGE_FAILED_MESSAGE = 'Не вдалося зберегти вибране в браузері: після перезавантаження сторінки воно зникне.';
export function toggleFavorite(ids, id) {
    const next = new Set(ids);
    if (next.has(id)) {
        next.delete(id);
    }
    else {
        next.add(id);
    }
    return next;
}
export function isFavoritesChange(key) {
    return key === null || key === FAVORITES_KEY;
}
//# sourceMappingURL=favorites.js.map