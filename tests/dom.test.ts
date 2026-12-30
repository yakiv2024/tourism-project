import { afterEach, describe, expect, it } from 'vitest';
import { createNotFoundMessage, requireElement, requireElements, todayIso } from '../src/dom.js';
import { createHighlightedText } from '../src/highlight.js';

afterEach(() => {
    document.body.innerHTML = '';
});

describe('requireElement', () => {
    it('повертає елемент потрібного типу', () => {
        document.body.innerHTML = '<button id="go">Далі</button>';
        const button = requireElement('#go', HTMLButtonElement);
        expect(button.textContent).toBe('Далі');
    });

    it('кидає помилку з назвою селектора, коли елемента немає', () => {
        expect(() => requireElement('#missing', HTMLElement)).toThrow('#missing');
    });

    it('кидає помилку, коли елемент має інший тип', () => {
        document.body.innerHTML = '<p id="text">Текст</p>';
        expect(() => requireElement('#text', HTMLButtonElement)).toThrow('#text');
    });

    it('шукає всередині переданого кореня', () => {
        document.body.innerHTML =
            '<div id="a"><span class="x">1</span></div><span class="x">2</span>';
        const root = requireElement('#a', HTMLElement);
        expect(requireElement('.x', HTMLSpanElement, root).textContent).toBe('1');
    });
});

describe('requireElements', () => {
    it('залишає лише елементи потрібного класу', () => {
        document.body.innerHTML = '<input class="f"><button class="f"></button><input class="f">';
        expect(requireElements('.f', HTMLInputElement)).toHaveLength(2);
    });

    it('повертає порожній масив, коли збігів немає', () => {
        expect(requireElements('.none', HTMLElement)).toEqual([]);
    });
});

describe('createNotFoundMessage', () => {
    it('складає розділ із заголовком, текстом і посиланням', () => {
        const section = createNotFoundMessage('Такого напрямку немає', 'index.html', 'До каталогу');
        expect(section.querySelector('h2')?.textContent).toBe('Позицію не знайдено');
        expect(section.querySelector('p')?.textContent).toBe('Такого напрямку немає');
        expect(section.querySelector('a')?.getAttribute('href')).toBe('index.html');
        expect(section.querySelector('a')?.textContent).toBe('До каталогу');
    });
});

describe('todayIso', () => {
    it.each([
        { date: new Date(2026, 0, 5), expected: '2026-01-05' },
        { date: new Date(2026, 11, 31), expected: '2026-12-31' },
        { date: new Date(2027, 8, 9), expected: '2027-09-09' },
    ])('$expected', ({ date, expected }) => {
        expect(todayIso(date)).toBe(expected);
    });
});

describe('createHighlightedText', () => {
    it('повертає лише рядок, коли запит порожній або не знайдено', () => {
        expect(createHighlightedText('Кіото', '')).toEqual(['Кіото']);
        expect(createHighlightedText('Кіото', 'Рим')).toEqual(['Кіото']);
    });

    it('обгортає збіг елементом mark без урахування регістру', () => {
        const parts = createHighlightedText('Кіото, Японія', 'ЯПОН');
        expect(parts).toHaveLength(3);
        expect(parts[0]).toBe('Кіото, ');
        expect(parts[2]).toBe('ія');
        const mark = parts[1];
        expect(mark instanceof HTMLElement ? mark.tagName : '').toBe('MARK');
        expect(mark instanceof HTMLElement ? mark.textContent : '').toBe('Япон');
    });

    it('вставляє розмітку з тексту як звичайний текст', () => {
        const parts = createHighlightedText('<b>Рим</b>', 'рим');
        const mark = parts[1];
        expect(mark instanceof HTMLElement ? mark.innerHTML : '').toBe('Рим');
        expect(parts[0]).toBe('<b>');
    });
});
