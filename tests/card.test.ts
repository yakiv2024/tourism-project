import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCard } from '../src/card.js';
import { describeNoResults, renderCatalog } from '../src/catalog.js';
import { createCardTemplate, createTemplate } from './dom-fixtures.js';
import { makeCatalog, makeDestination } from './fixtures.js';

beforeEach(() => {
    vi.stubGlobal('CSS', { escape: (value: string) => value });
});

afterEach(() => {
    vi.unstubAllGlobals();
});

function textOf(root: ParentNode, selector: string): string {
    return root.querySelector(selector)?.textContent ?? '';
}

describe('createCard', () => {
    it('заповнює картку даними напрямку', () => {
        const item = makeDestination({ id: 'rome', title: 'Рим', image: 'images/rome-960.webp' });
        const card = createCard(item, createCardTemplate());
        expect(textOf(card, '.card__title-link')).toBe('Рим');
        expect(card.querySelector('.card__title-link')?.getAttribute('href')).toContain(
            'details.html?id=rome',
        );
        expect(textOf(card, '.card__description')).toBe(item.description);
        expect(textOf(card, '.card__region')).toBe('Європа');
        expect(textOf(card, '.card__season')).toBe('Червень');
        expect(textOf(card, '.card__status')).toBe('Відкрито для туристів');
        expect(textOf(card, '.card__price')).toContain('100');
        expect(card.querySelector('.card__image')?.getAttribute('alt')).toBe(item.imageAlt);
    });

    it('зберігає ідентифікатор і назву в атрибутах data-', () => {
        const card = createCard(
            makeDestination({ id: 'rome', title: 'Рим' }),
            createCardTemplate(),
        );
        const article = card.querySelector('.card');
        expect(article instanceof HTMLElement ? article.dataset.id : '').toBe('rome');
        expect(article instanceof HTMLElement ? article.dataset.title : '').toBe('Рим');
    });

    it('підсвічує збіг із запитом елементом mark', () => {
        const card = createCard(makeDestination({ title: 'Кіото' }), createCardTemplate(), {
            query: 'ото',
        });
        expect(textOf(card, '.card__title-link mark')).toBe('ото');
    });

    it('задає srcset для зображення з адресою за шаблоном', () => {
        const card = createCard(makeDestination({ id: 'test' }), createCardTemplate());
        expect(card.querySelector('.card__image')?.getAttribute('srcset')).toContain('320w');
    });

    it('для чужого зображення бере мініатюру й не задає srcset', () => {
        const item = makeDestination({ image: 'custom.png', imageSmall: 'small.png' });
        const image = createCard(item, createCardTemplate()).querySelector('.card__image');
        expect(image?.getAttribute('src')).toBe(new URL('small.png', document.baseURI).href);
        expect(image?.hasAttribute('srcset')).toBe(false);
    });

    it('не задає src, якщо адреса зображення небезпечна', () => {
        const item = makeDestination({ image: 'custom.png', imageSmall: 'javascript:alert(1)' });
        const image = createCard(item, createCardTemplate()).querySelector('.card__image');
        expect(image?.hasAttribute('src')).toBe(false);
    });

    it.each([
        { index: 0, priority: 'high' },
        { index: 1, priority: 'high' },
        { index: 2, priority: null },
        { index: 10, priority: null },
    ])('картка з індексом $index має fetchpriority $priority', ({ index, priority }) => {
        const card = createCard(makeDestination(), createCardTemplate(), { index });
        expect(card.querySelector('.card__image')?.getAttribute('fetchpriority')).toBe(priority);
    });

    it('позначає кнопки вибраного й плану за переданими наборами', () => {
        const item = makeDestination({ id: 'rome', title: 'Рим' });
        const card = createCard(item, createCardTemplate(), {
            favorites: new Set(['rome']),
            plan: [],
        });
        const favorite = card.querySelector('[data-action="favorite"]');
        const plan = card.querySelector('[data-action="plan"]');
        expect(favorite?.getAttribute('aria-pressed')).toBe('true');
        expect(favorite?.getAttribute('aria-label')).toBe('У вибране: Рим');
        expect(plan?.getAttribute('aria-pressed')).toBe('false');
        expect(plan?.getAttribute('aria-label')).toBe('У план поїздок: Рим');
    });

    it('зв’язує кнопку опису з абзацом через aria-controls', () => {
        const card = createCard(makeDestination({ id: 'rome' }), createCardTemplate());
        const toggle = card.querySelector('[data-action="toggle-description"]');
        expect(toggle?.getAttribute('aria-controls')).toBe('description-rome');
        expect(card.querySelector('.card__description')?.id).toBe('description-rome');
    });

    it('без дій прибирає блок кнопок', () => {
        const card = createCard(makeDestination(), createCardTemplate(), { withActions: false });
        expect(card.querySelector('.card__actions')).toBeNull();
    });

    it('використовує індекс для затримки появи, обмежуючи її', () => {
        const card = createCard(makeDestination(), createCardTemplate(), { staggerIndex: 50 });
        expect(card.style.getPropertyValue('--index')).toBe('8');
    });
});

describe('помилки неповного шаблону', () => {
    it('шаблон без зображення викликає помилку з назвою селектора', () => {
        const template = createTemplate(
            '<li class="catalog__item"><article class="card"><a class="card__title-link"></a></article></li>',
        );
        expect(() => createCard(makeDestination(), template)).toThrow('.card__image');
    });

    it('шаблон без елемента списку викликає помилку', () => {
        const template = createTemplate('<div class="card"></div>');
        expect(() => createCard(makeDestination(), template)).toThrow('.catalog__item');
    });

    it('порожній шаблон викликає помилку', () => {
        expect(() => createCard(makeDestination(), createTemplate(''))).toThrow();
    });
});

describe('renderCatalog', () => {
    it('замінює вміст списку картками й повертає їх кількість', () => {
        const list = document.createElement('ul');
        list.append(document.createElement('li'));
        const count = renderCatalog(list, makeCatalog(), createCardTemplate());
        expect(count).toBe(4);
        expect(list.children).toHaveLength(4);
    });

    it('для порожнього списку очищає каталог', () => {
        const list = document.createElement('ul');
        list.append(document.createElement('li'));
        expect(renderCatalog(list, [], createCardTemplate())).toBe(0);
        expect(list.children).toHaveLength(0);
    });

    it('передає запит і вибране в усі картки', () => {
        const list = document.createElement('ul');
        renderCatalog(list, makeCatalog(), createCardTemplate(), {
            query: 'рим',
            favorites: new Set(['rome']),
        });
        expect(list.querySelectorAll('mark')).toHaveLength(1);
        expect(list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]')).toHaveLength(
            1,
        );
    });
});

describe('describeNoResults', () => {
    it.each([
        { query: '', label: null, expected: 'Серед усіх регіонів нічого не знайдено.' },
        { query: '', label: 'Азія', expected: 'У регіоні «Азія» нічого не знайдено.' },
        {
            query: ' рим ',
            label: null,
            expected: 'За запитом «рим» серед усіх регіонів нічого не знайдено.',
        },
        {
            query: 'храм',
            label: 'Азія',
            expected: 'За запитом «храм» у регіоні «Азія» нічого не знайдено.',
        },
    ])('запит «$query», регіон $label', ({ query, label, expected }) => {
        expect(describeNoResults(query, label)).toBe(expected);
    });
});
