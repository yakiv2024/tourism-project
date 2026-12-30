import { hideNotice, showNoticeText } from './notice.js';
import {
    DEFAULT_THEME,
    getLocalStorage,
    isTheme,
    loadTheme,
    saveTheme,
    THEME_KEY,
    type Theme,
} from './storage.js';
 
export const THEME_STORAGE_FAILED_MESSAGE =
    'Тему не вдалося зберегти: після перезавантаження сторінки вона повернеться до попередньої.';
 
export function applyTheme(root: HTMLElement, theme: Theme): void {
    if (theme === DEFAULT_THEME) {
        delete root.dataset.theme;
    } else {
        root.dataset.theme = theme;
    }
}
 
export function isThemeChange(key: string | null): boolean {
    return key === null || key === THEME_KEY;
}
 
export function checkThemeRadio(radios: Iterable<HTMLInputElement>, theme: Theme): void {
    for (const radio of radios) {
        radio.checked = radio.value === theme;
    }
}
 
export function initThemeSwitch(
    group: HTMLElement,
    status: HTMLElement,
    root: HTMLElement,
    storage: Storage | null,
): void {
    const radios = group.querySelectorAll<HTMLInputElement>('input[name="theme"]');
 
    const show = (theme: Theme): void => {
        applyTheme(root, theme);
        checkThemeRadio(radios, theme);
    };
 
    show(loadTheme(storage));
 
    group.addEventListener('change', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement) || !isTheme(target.value)) {
            return;
        }
        applyTheme(root, target.value);
        if (saveTheme(storage, target.value)) {
            hideNotice(status);
        } else {
            showNoticeText(status, THEME_STORAGE_FAILED_MESSAGE);
        }
    });
 
    window.addEventListener('storage', (event) => {
        if (isThemeChange(event.key)) {
            show(loadTheme(getLocalStorage()));
        }
    });
}
 