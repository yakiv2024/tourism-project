import { describe, expect, it } from 'vitest';
import { NOTICES, hideNotice, readNotice, showNotice, showNoticeText } from '../src/notice.js';

describe('readNotice', () => {
    it.each([
        { search: 'notice=created', expected: 'created' },
        { search: 'notice=updated', expected: 'updated' },
        { search: 'notice=deleted', expected: 'deleted' },
        { search: 'notice=hacked', expected: null },
        { search: 'other=1', expected: null },
        { search: '', expected: null },
    ])('«$search» → $expected', ({ search, expected }) => {
        expect(readNotice(new URLSearchParams(search))).toBe(expected);
    });
});

describe('показ повідомлень', () => {
    it('showNotice виводить текст повідомлення й показує елемент', () => {
        const element = document.createElement('p');
        element.hidden = true;
        showNotice(element, 'created');
        expect(element.textContent).toBe(NOTICES.created);
        expect(element.hidden).toBe(false);
    });

    it('showNoticeText виводить довільний текст', () => {
        const element = document.createElement('p');
        showNoticeText(element, 'Не вдалося зберегти');
        expect(element.textContent).toBe('Не вдалося зберегти');
        expect(element.hidden).toBe(false);
    });

    it('hideNotice очищає текст і ховає елемент', () => {
        const element = document.createElement('p');
        showNoticeText(element, 'Текст');
        hideNotice(element);
        expect(element.textContent).toBe('');
        expect(element.hidden).toBe(true);
    });
});
