export const STORAGE_PREFIX = 'tourism-project';
export const FAVORITES_KEY = `${STORAGE_PREFIX}:favorites:v1`;
export const PLAN_KEY = `${STORAGE_PREFIX}:plan:v1`;
export const THEME_KEY = `${STORAGE_PREFIX}:theme:v1`;
export const THEMES = ['system', 'light', 'dark'];
export const DEFAULT_THEME = 'system';
function isStringArray(value) {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
export function isTheme(value) {
    return THEMES.some((theme) => theme === value);
}
function parseStringArray(text) {
    if (text === null) {
        return [];
    }
    try {
        const data = JSON.parse(text);
        return isStringArray(data) ? data : [];
    }
    catch {
        return [];
    }
}
export function parseFavorites(text) {
    return new Set(parseStringArray(text));
}
export function serializeFavorites(ids) {
    return JSON.stringify([...ids].toSorted());
}
export function parsePlan(text) {
    return [...new Set(parseStringArray(text))];
}
export function serializePlan(ids) {
    return JSON.stringify([...new Set(ids)]);
}
export function parseTheme(text) {
    return isTheme(text) ? text : DEFAULT_THEME;
}
export function getLocalStorage() {
    try {
        return window.localStorage;
    }
    catch {
        return null;
    }
}
export function readItem(storage, key) {
    if (storage === null) {
        return null;
    }
    try {
        return storage.getItem(key);
    }
    catch {
        return null;
    }
}
export function writeItem(storage, key, value) {
    if (storage === null) {
        return false;
    }
    try {
        storage.setItem(key, value);
        return true;
    }
    catch {
        return false;
    }
}
export function loadFavorites(storage) {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}
export function saveFavorites(storage, ids) {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}
export function loadPlan(storage) {
    return parsePlan(readItem(storage, PLAN_KEY));
}
export function savePlan(storage, ids) {
    return writeItem(storage, PLAN_KEY, serializePlan(ids));
}
export function loadTheme(storage) {
    return parseTheme(readItem(storage, THEME_KEY));
}
export function saveTheme(storage, theme) {
    return writeItem(storage, THEME_KEY, theme);
}
//# sourceMappingURL=storage.js.map