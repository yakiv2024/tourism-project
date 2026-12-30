import { describe, expect, it } from 'vitest';
import { buildCatalogParams, buildWhere } from '../src/catalog-params.js';
import {
    buildCatalogHref,
    parsePage,
    readCatalogQuery,
    writeCatalogQuery,
} from '../src/catalog-query.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
 
describe('parsePage', () => {
    it.each([
        { value: '3', expected: 3 },
        { value: '1', expected: 1 },
        { value: '0', expected: 1 },
        { value: '-2', expected: 1 },
        { value: 'abc', expected: 1 },
        { value: '2.5', expected: 1 },
        { value: null, expected: 1 },
    ])('«$value» → $expected', ({ value, expected }) => {
        expect(parsePage(value)).toBe(expected);
    });
});
 
describe('readCatalogQuery', () => {
    it('читає всі параметри', () => {
        const params = new URLSearchParams('query=рим&category=europe&sort=price-desc&page=2');
        expect(readCatalogQuery(params)).toEqual({
            query: 'рим',
            category: 'europe',
            sort: 'price-desc',
            page: 2,
        });
    });
 
    it('підставляє значення за замовчуванням для неправильних параметрів', () => {
        const params = new URLSearchParams('category=moon&sort=random&page=-1');
        expect(readCatalogQuery(params)).toEqual(DEFAULT_QUERY);
    });
 
    it('обмежує довжину запиту 80 символами', () => {
        const params = new URLSearchParams({ query: 'а'.repeat(200) });
        expect(readCatalogQuery(params).query).toHaveLength(80);
    });
 
    it('приймає параметр q з форми пошуку в шапці', () => {
        expect(readCatalogQuery(new URLSearchParams('q=Кіото')).query).toBe('Кіото');
    });
});
 
describe('запис запиту в адресу', () => {
    it('не записує значення за замовчуванням', () => {
        expect(writeCatalogQuery(DEFAULT_QUERY)).toBe('');
    });
 
    it('записує лише змінені параметри', () => {
        const query = { ...DEFAULT_QUERY, category: 'asia' as const, page: 3 };
        expect(writeCatalogQuery(query)).toBe('category=asia&page=3');
    });
 
    it('buildCatalogHref додає рядок запиту тільки за потреби', () => {
        expect(buildCatalogHref('index.html', DEFAULT_QUERY)).toBe('index.html');
        expect(buildCatalogHref('index.html', { ...DEFAULT_QUERY, sort: 'price-asc' })).toBe(
            'index.html?sort=price-asc',
        );
    });
 
    it('запис і читання взаємно обернені', () => {
        const query = {
            query: 'місто',
            category: 'africa' as const,
            sort: 'date-desc' as const,
            page: 4,
        };
        const restored = readCatalogQuery(new URLSearchParams(writeCatalogQuery(query)));
        expect(restored).toEqual(query);
    });
});
 
describe('параметри запиту до сервера', () => {
    it('buildWhere повертає null без фільтрів', () => {
        expect(buildWhere(DEFAULT_QUERY)).toBeNull();
    });
 
    it('buildWhere поєднує регіон і текстовий пошук', () => {
        const where = buildWhere({ ...DEFAULT_QUERY, category: 'asia', query: '  Храм ' });
        const parsed: unknown = JSON.parse(where ?? 'null');
        expect(parsed).toEqual({
            category: { eq: 'asia' },
            or: [{ title: { contains: 'храм' } }, { description: { contains: 'храм' } }],
        });
    });
 
    it('buildCatalogParams містить сортування й розмір сторінки', () => {
        expect(buildCatalogParams({ ...DEFAULT_QUERY, sort: 'price-desc', page: 2 })).toEqual({
            _sort: '-price',
            _page: '2',
            _per_page: '6',
        });
    });
});
 