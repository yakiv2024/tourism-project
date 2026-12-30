import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    DEFAULT_THEME,
    FAVORITES_KEY,
    PLAN_KEY,
    STORAGE_PREFIX,
    THEME_KEY,
    getLocalStorage,
    isTheme,
    loadFavorites,
    loadPlan,
    loadTheme,
    parseFavorites,
    parsePlan,
    parseTheme,
    readItem,
    saveFavorites,
    savePlan,
    saveTheme,
    serializeFavorites,
    serializePlan,
    writeItem,
} from '../src/storage.js';

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('ключі', () => {
    it('мають префікс проєкту й версію', () => {
        expect(STORAGE_PREFIX).toBe('tourism-project');
        expect(FAVORITES_KEY).toBe('tourism-project:favorites:v1');
        expect(PLAN_KEY).toBe('tourism-project:plan:v1');
        expect(THEME_KEY).toBe('tourism-project:theme:v1');
    });
});

describe('parseFavorites', () => {
    it.each([
        { name: 'відсутнє значення', text: null, expected: [] },
        { name: 'порожній рядок', text: '', expected: [] },
        { name: 'неправильний JSON', text: '{broken', expected: [] },
        { name: 'об’єкт замість масиву', text: '{"a":1}', expected: [] },
        { name: 'масив чисел', text: '[1,2]', expected: [] },
        { name: 'масив із числом всередині', text: '["a",2]', expected: [] },
        { name: 'правильний масив', text: '["rome","kyoto"]', expected: ['rome', 'kyoto'] },
        { name: 'дублікати', text: '["rome","rome"]', expected: ['rome'] },
    ])('$name', ({ text, expected }) => {
        expect([...parseFavorites(text)]).toEqual(expected);
    });
});

describe('serializeFavorites і serializePlan', () => {
    it('вибране записується відсортованим', () => {
        expect(serializeFavorites(new Set(['rome', 'bali', 'kyoto']))).toBe(
            '["bali","kyoto","rome"]',
        );
    });

    it('план зберігає порядок і прибирає дублікати', () => {
        expect(serializePlan(['rome', 'bali', 'rome'])).toBe('["rome","bali"]');
    });

    it('запис і читання вибраного взаємно обернені', () => {
        const ids = new Set(['rome', 'bali']);
        expect(parseFavorites(serializeFavorites(ids))).toEqual(ids);
    });
});

describe('parsePlan', () => {
    it.each([
        { text: null, expected: [] },
        { text: 'not json', expected: [] },
        { text: '[1]', expected: [] },
        { text: '["b","a","b"]', expected: ['b', 'a'] },
    ])('«$text»', ({ text, expected }) => {
        expect(parsePlan(text)).toEqual(expected);
    });
});

describe('тема', () => {
    it.each([
        { value: 'system', expected: true },
        { value: 'light', expected: true },
        { value: 'dark', expected: true },
        { value: 'blue', expected: false },
        { value: null, expected: false },
        { value: 1, expected: false },
    ])('isTheme($value) → $expected', ({ value, expected }) => {
        expect(isTheme(value)).toBe(expected);
    });

    it.each([
        { text: 'dark', expected: 'dark' },
        { text: 'light', expected: 'light' },
        { text: 'DARK', expected: DEFAULT_THEME },
        { text: '', expected: DEFAULT_THEME },
        { text: null, expected: DEFAULT_THEME },
    ])('parseTheme(«$text») → $expected', ({ text, expected }) => {
        expect(parseTheme(text)).toBe(expected);
    });
});

describe('readItem і writeItem', () => {
    it('із null-сховищем читання повертає null, а запис повертає false', () => {
        expect(readItem(null, 'key')).toBeNull();
        expect(writeItem(null, 'key', 'value')).toBe(false);
    });

    it('записує й читає значення', () => {
        expect(writeItem(localStorage, 'key', 'value')).toBe(true);
        expect(readItem(localStorage, 'key')).toBe('value');
    });

    it('переповнене сховище дає false, а не виняток', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Квоту вичерпано', 'QuotaExceededError');
        });
        expect(writeItem(localStorage, 'key', 'value')).toBe(false);
    });

    it('заблоковане читання дає null, а не виняток', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('Доступ заборонено', 'SecurityError');
        });
        expect(readItem(localStorage, 'key')).toBeNull();
    });
});

describe('збереження між візитами', () => {
    it('getLocalStorage повертає сховище браузера', () => {
        expect(getLocalStorage()).toBe(localStorage);
    });

    it('вибране переживає «перезавантаження»', () => {
        expect(saveFavorites(localStorage, new Set(['rome', 'kyoto']))).toBe(true);
        expect([...loadFavorites(localStorage)]).toEqual(['kyoto', 'rome']);
    });

    it('план зберігає порядок напрямків', () => {
        expect(savePlan(localStorage, ['rome', 'bali', 'kyoto'])).toBe(true);
        expect(loadPlan(localStorage)).toEqual(['rome', 'bali', 'kyoto']);
    });

    it('тема зберігається й читається', () => {
        expect(saveTheme(localStorage, 'dark')).toBe(true);
        expect(loadTheme(localStorage)).toBe('dark');
    });

    it('порожнє сховище дає значення за замовчуванням', () => {
        expect(loadFavorites(localStorage).size).toBe(0);
        expect(loadPlan(localStorage)).toEqual([]);
        expect(loadTheme(localStorage)).toBe(DEFAULT_THEME);
    });

    it('пошкоджені дані не дають помилок у консолі й замінюються типовими', () => {
        const errorSpy = vi.spyOn(console, 'error');
        localStorage.setItem(FAVORITES_KEY, '{broken');
        localStorage.setItem(PLAN_KEY, '[1,2,3]');
        localStorage.setItem(THEME_KEY, 'neon');
        expect(loadFavorites(localStorage).size).toBe(0);
        expect(loadPlan(localStorage)).toEqual([]);
        expect(loadTheme(localStorage)).toBe(DEFAULT_THEME);
        expect(errorSpy).not.toHaveBeenCalled();
    });

    it('збереження в переповнене сховище повідомляє про невдачу', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Квоту вичерпано', 'QuotaExceededError');
        });
        expect(saveFavorites(localStorage, new Set(['rome']))).toBe(false);
        expect(savePlan(localStorage, ['rome'])).toBe(false);
        expect(saveTheme(localStorage, 'light')).toBe(false);
    });
});
