import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FAVORITES_KEY, THEME_KEY } from '../src/storage.js';
import {
    THEME_STORAGE_FAILED_MESSAGE,
    applyTheme,
    checkThemeRadio,
    initThemeSwitch,
    isThemeChange,
} from '../src/theme.js';

interface Switch {
    group: HTMLElement;
    status: HTMLElement;
    radios: HTMLInputElement[];
}

function createSwitch(): Switch {
    document.body.innerHTML = `
        <fieldset id="theme-switch">
            <input type="radio" name="theme" value="system" checked>
            <input type="radio" name="theme" value="light">
            <input type="radio" name="theme" value="dark">
        </fieldset>
        <p id="theme-status" hidden></p>
    `;
    const group = document.querySelector('#theme-switch');
    const status = document.querySelector('#theme-status');
    if (!(group instanceof HTMLElement) || !(status instanceof HTMLElement)) {
        throw new Error('Розмітку перемикача не створено');
    }
    return { group, status, radios: Array.from(group.querySelectorAll('input')) };
}

function choose(radios: readonly HTMLInputElement[], value: string): void {
    const radio = radios.find((item) => item.value === value);
    if (radio === undefined) {
        throw new Error(`Немає перемикача ${value}`);
    }
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
}

function checkedValue(radios: readonly HTMLInputElement[]): string | undefined {
    return radios.find((radio) => radio.checked)?.value;
}

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    vi.restoreAllMocks();
    delete document.documentElement.dataset.theme;
    document.body.innerHTML = '';
});

describe('applyTheme', () => {
    it.each([
        { theme: 'light' as const, expected: 'light' },
        { theme: 'dark' as const, expected: 'dark' },
        { theme: 'system' as const, expected: undefined },
    ])('тема $theme', ({ theme, expected }) => {
        applyTheme(document.documentElement, theme);
        expect(document.documentElement.dataset.theme).toBe(expected);
    });

    it('тема «як у системі» прибирає атрибут, що був установлений раніше', () => {
        applyTheme(document.documentElement, 'dark');
        applyTheme(document.documentElement, 'system');
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    });
});

describe('допоміжні функції теми', () => {
    it.each([
        { key: THEME_KEY, expected: true },
        { key: null, expected: true },
        { key: FAVORITES_KEY, expected: false },
    ])('isThemeChange($key)', ({ key, expected }) => {
        expect(isThemeChange(key)).toBe(expected);
    });

    it('checkThemeRadio позначає лише потрібний перемикач', () => {
        const { radios } = createSwitch();
        checkThemeRadio(radios, 'dark');
        expect(checkedValue(radios)).toBe('dark');
    });
});

describe('initThemeSwitch', () => {
    it('показує збережену тему під час запуску', () => {
        localStorage.setItem(THEME_KEY, 'dark');
        const { group, status, radios } = createSwitch();
        initThemeSwitch(group, status, document.documentElement, localStorage);
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(checkedValue(radios)).toBe('dark');
    });

    it('без збереженого значення лишається «як у системі»', () => {
        const { group, status, radios } = createSwitch();
        initThemeSwitch(group, status, document.documentElement, localStorage);
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
        expect(checkedValue(radios)).toBe('system');
    });

    it('пошкоджене збережене значення замінюється типовим', () => {
        localStorage.setItem(THEME_KEY, 'neon');
        const { group, status, radios } = createSwitch();
        initThemeSwitch(group, status, document.documentElement, localStorage);
        expect(checkedValue(radios)).toBe('system');
    });

    it.each([{ value: 'light' }, { value: 'dark' }, { value: 'system' }])(
        'вибір «$value» застосовується одразу й зберігається',
        ({ value }) => {
            const { group, status, radios } = createSwitch();
            initThemeSwitch(group, status, document.documentElement, localStorage);
            choose(radios, value);
            expect(localStorage.getItem(THEME_KEY)).toBe(value);
            expect(document.documentElement.dataset.theme).toBe(
                value === 'system' ? undefined : value,
            );
            expect(status.hidden).toBe(true);
        },
    );

    it('коли запис не вдався, тема застосовується, а в статусі з’являється повідомлення', () => {
        const { group, status, radios } = createSwitch();
        initThemeSwitch(group, status, document.documentElement, localStorage);
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Квоту вичерпано', 'QuotaExceededError');
        });
        choose(radios, 'dark');
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(status.hidden).toBe(false);
        expect(status.textContent).toBe(THEME_STORAGE_FAILED_MESSAGE);
    });

    it('успішний запис після невдалого прибирає повідомлення', () => {
        const { group, status, radios } = createSwitch();
        initThemeSwitch(group, status, document.documentElement, localStorage);
        const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Квоту вичерпано', 'QuotaExceededError');
        });
        choose(radios, 'dark');
        spy.mockRestore();
        choose(radios, 'light');
        expect(status.hidden).toBe(true);
    });

    it('подія storage в іншій вкладці оновлює тему й перемикач', () => {
        const { group, status, radios } = createSwitch();
        initThemeSwitch(group, status, document.documentElement, localStorage);
        localStorage.setItem(THEME_KEY, 'dark');
        window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY }));
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(checkedValue(radios)).toBe('dark');
    });

    it('подія storage з чужим ключем нічого не змінює', () => {
        const { group, status, radios } = createSwitch();
        initThemeSwitch(group, status, document.documentElement, localStorage);
        localStorage.setItem(THEME_KEY, 'dark');
        window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_KEY }));
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
        expect(checkedValue(radios)).toBe('system');
    });
});
