import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    SKELETON_COUNT,
    createSkeleton,
    describePage,
    renderCatalogState,
} from '../src/catalog-view.js';
import { renderPagination } from '../src/pagination-view.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { makeCatalog } from './fixtures.js';
import { createCatalogView } from './dom-fixtures.js';

beforeEach(() => {
    vi.stubGlobal('CSS', { escape: (value: string) => value });
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('renderCatalogState', () => {
    it('стан loading показує заглушки й позначає список зайнятим', () => {
        const view = createCatalogView();
        renderCatalogState(view, { status: 'loading' }, DEFAULT_QUERY);
        expect(view.list.children).toHaveLength(SKELETON_COUNT);
        expect(view.list.getAttribute('aria-busy')).toBe('true');
        expect(view.status.textContent).toBe('Завантаження…');
    });

    it('стан success показує картки, статистику й підсумок', () => {
        const view = createCatalogView();
        const data = makeCatalog().slice(0, 2);
        renderCatalogState(
            view,
            { status: 'success', data: { data, page: 1, pages: 1, total: 2 } },
            DEFAULT_QUERY,
        );
        expect(view.list.children).toHaveLength(2);
        expect(view.statsList.children).toHaveLength(9);
        expect(view.status.textContent).toBe('Знайдено 2 напрямки');
        expect(view.list.hasAttribute('aria-busy')).toBe(false);
        expect(view.pagination.hidden).toBe(true);
    });

    it('стан success із кількома сторінками показує пагінацію', () => {
        const view = createCatalogView();
        const data = makeCatalog();
        renderCatalogState(
            view,
            { status: 'success', data: { data, page: 2, pages: 3, total: 14 } },
            { ...DEFAULT_QUERY, page: 2 },
        );
        expect(view.pagination.hidden).toBe(false);
        expect(view.status.textContent).toContain('сторінка 2 з 3');
    });

    it('стан empty показує повідомлення й очищає список', () => {
        const view = createCatalogView();
        view.list.append(document.createElement('li'));
        renderCatalogState(view, { status: 'empty' }, { ...DEFAULT_QUERY, query: 'Атлантида' });
        expect(view.empty.hidden).toBe(false);
        expect(view.emptyText.textContent).toContain('Атлантида');
        expect(view.list.children).toHaveLength(0);
        expect(view.status.textContent).toBe('Знайдено 0 напрямків');
    });

    it.each([
        { canRetry: true, retryHidden: false },
        { canRetry: false, retryHidden: true },
    ])('стан error, повтор $canRetry', ({ canRetry, retryHidden }) => {
        const view = createCatalogView();
        renderCatalogState(
            view,
            { status: 'error', message: 'Сервер недоступний', canRetry },
            DEFAULT_QUERY,
        );
        expect(view.error.hidden).toBe(false);
        expect(view.errorText.textContent).toBe('Сервер недоступний');
        expect(view.retryButton.hidden).toBe(retryHidden);
        expect(view.status.textContent).toBe('Каталог не завантажено');
    });

    it('перехід від помилки до успіху ховає повідомлення про помилку', () => {
        const view = createCatalogView();
        renderCatalogState(view, { status: 'error', message: 'x', canRetry: true }, DEFAULT_QUERY);
        const data = makeCatalog();
        renderCatalogState(
            view,
            { status: 'success', data: { data, page: 1, pages: 1, total: 4 } },
            DEFAULT_QUERY,
        );
        expect(view.error.hidden).toBe(true);
    });
});

describe('допоміжні функції каталогу', () => {
    it('createSkeleton створює недоступну для читачів заглушку з чотирма блоками', () => {
        const skeleton = createSkeleton();
        expect(skeleton.getAttribute('aria-hidden')).toBe('true');
        expect(skeleton.children).toHaveLength(4);
    });

    it('describePage додає номер сторінки лише для кількох сторінок', () => {
        const data = makeCatalog();
        expect(describePage({ data, page: 1, pages: 1, total: 4 })).toBe('Знайдено 4 напрямки');
        expect(describePage({ data, page: 2, pages: 3, total: 14 })).toBe(
            'Знайдено 14 напрямків, сторінка 2 з 3',
        );
    });
});

describe('renderPagination', () => {
    function hrefs(nav: HTMLElement): (string | null)[] {
        return Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'));
    }

    it('для однієї сторінки ховає навігацію', () => {
        const nav = document.createElement('nav');
        renderPagination(nav, DEFAULT_QUERY, 1, 'index.html');
        expect(nav.hidden).toBe(true);
        expect(nav.children).toHaveLength(0);
    });

    it('на першій сторінці немає посилання «Назад»', () => {
        const nav = document.createElement('nav');
        renderPagination(nav, DEFAULT_QUERY, 3, 'index.html');
        expect(nav.hidden).toBe(false);
        expect(nav.textContent).not.toContain('Назад');
        expect(nav.textContent).toContain('Далі');
        expect(hrefs(nav)).toEqual(['index.html?page=2', 'index.html?page=3', 'index.html?page=2']);
    });

    it('на середній сторінці є обидва напрямки, а поточна позначена aria-current', () => {
        const nav = document.createElement('nav');
        renderPagination(nav, { ...DEFAULT_QUERY, page: 2 }, 3, 'index.html');
        expect(nav.textContent).toContain('Назад');
        expect(nav.textContent).toContain('Далі');
        const current = nav.querySelector('[aria-current="page"]');
        expect(current?.textContent).toBe('2');
        expect(current?.tagName).toBe('SPAN');
    });

    it('зберігає фільтри в адресах сторінок', () => {
        const nav = document.createElement('nav');
        renderPagination(
            nav,
            { ...DEFAULT_QUERY, category: 'asia', sort: 'price-asc' },
            2,
            'index.html',
        );
        expect(hrefs(nav)).toContain('index.html?category=asia&sort=price-asc&page=2');
    });
});
