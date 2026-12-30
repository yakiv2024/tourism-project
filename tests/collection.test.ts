import { describe, expect, it } from 'vitest';
import {
    applyFilters,
    calculateStats,
    compareByDateDesc,
    compareByPriceAsc,
    compareByPriceDesc,
    compareByTitle,
    countByCategory,
    filterByCategory,
    filterByQuery,
    findById,
    getComparator,
    lookupItem,
    matchesQuery,
    normalize,
} from '../src/collection.js';
import { makeCatalog, makeDestination } from './fixtures.js';
 
const catalog = makeCatalog();
 
function ids(items: readonly { id: string }[]): string[] {
    return items.map((item) => item.id);
}
 
describe('normalize', () => {
    it.each([
        { input: '  РИМ  ', expected: 'рим' },
        { input: 'Кіото', expected: 'кіото' },
        { input: '   ', expected: '' },
    ])('«$input» → «$expected»', ({ input, expected }) => {
        expect(normalize(input)).toBe(expected);
    });
});
 
describe('пошук за запитом', () => {
    it('шукає в назві без урахування регістру', () => {
        expect(ids(filterByQuery(catalog, 'РИМ'))).toEqual(['rome']);
    });
 
    it('шукає в описі', () => {
        expect(ids(filterByQuery(catalog, 'храмів'))).toEqual(['kyoto']);
    });
 
    it('порожній запит повертає копію всього списку', () => {
        const result = filterByQuery(catalog, '  ');
        expect(result).toEqual(catalog);
        expect(result).not.toBe(catalog);
    });
 
    it('повертає порожній список, коли збігів немає', () => {
        expect(filterByQuery(catalog, 'Атлантида')).toHaveLength(0);
    });
 
    it('matchesQuery збігається з filterByQuery для одного елемента', () => {
        const [first] = catalog;
        expect(first).toBeDefined();
        if (first !== undefined) {
            expect(matchesQuery(first, 'рим')).toBe(true);
            expect(matchesQuery(first, 'токіо')).toBe(false);
        }
    });
});
 
describe('фільтр за регіоном', () => {
    it.each([
        { category: 'all' as const, expected: ['rome', 'kyoto', 'bali', 'cape-town'] },
        { category: 'asia' as const, expected: ['kyoto', 'bali'] },
        { category: 'africa' as const, expected: ['cape-town'] },
        { category: 'north-america' as const, expected: [] },
    ])('регіон $category', ({ category, expected }) => {
        expect(ids(filterByCategory(catalog, category))).toEqual(expected);
    });
});
 
describe('порівняння та сортування', () => {
    const cheap = makeDestination({ title: 'А', price: 10, addedAt: '2026-05-01' });
    const dear = makeDestination({ title: 'Б', price: 20, addedAt: '2026-01-01' });
 
    it('compareByTitle впорядковує за алфавітом української мови', () => {
        expect(compareByTitle(cheap, dear)).toBeLessThan(0);
        expect(compareByTitle(dear, cheap)).toBeGreaterThan(0);
        expect(compareByTitle(cheap, cheap)).toBe(0);
    });
 
    it('compareByPriceAsc і compareByPriceDesc протилежні', () => {
        expect(compareByPriceAsc(cheap, dear)).toBeLessThan(0);
        expect(compareByPriceDesc(cheap, dear)).toBeGreaterThan(0);
    });
 
    it('compareByDateDesc ставить новіші першими', () => {
        expect(compareByDateDesc(cheap, dear)).toBeLessThan(0);
    });
 
    it('applyFilters сортує за назвою за алфавітом', () => {
        const result = applyFilters(catalog, { query: '', category: 'all', sort: 'title-asc' });
        expect(result.map((item) => item.title)).toEqual(['Балі', 'Кейптаун', 'Кіото', 'Рим']);
    });
 
    it.each([
        { sort: 'price-asc' as const, expected: ['bali', 'cape-town', 'kyoto', 'rome'] },
        { sort: 'price-desc' as const, expected: ['rome', 'kyoto', 'cape-town', 'bali'] },
        { sort: 'date-desc' as const, expected: ['bali', 'rome', 'kyoto', 'cape-town'] },
    ])('applyFilters із сортуванням $sort', ({ sort, expected }) => {
        const result = applyFilters(catalog, { query: '', category: 'all', sort });
        expect(ids(result)).toEqual(expected);
    });
 
    it('getComparator повертає функцію для кожного ключа', () => {
        expect(getComparator('price-asc')).toBe(compareByPriceAsc);
        expect(getComparator('price-desc')).toBe(compareByPriceDesc);
    });
 
    it('applyFilters поєднує запит, регіон і сортування та не змінює вхідний масив', () => {
        const before = ids(catalog);
        const result = applyFilters(catalog, {
            query: 'місто',
            category: 'asia',
            sort: 'price-asc',
        });
        expect(ids(result)).toEqual(['kyoto']);
        expect(ids(catalog)).toEqual(before);
    });
});
 
describe('calculateStats', () => {
    it('рахує кількість, середнє, мінімум, максимум і відкриті напрямки', () => {
        expect(calculateStats(catalog)).toEqual({
            count: 4,
            average: 111.25,
            min: 80,
            max: 150,
            inStock: 3,
        });
    });
 
    it('для порожнього списку повертає null замість Infinity', () => {
        expect(calculateStats([])).toEqual({
            count: 0,
            average: null,
            min: null,
            max: null,
            inStock: 0,
        });
    });
 
    it('для одного елемента мінімум дорівнює максимуму', () => {
        const stats = calculateStats([makeDestination({ price: 42 })]);
        expect(stats.min).toBe(42);
        expect(stats.max).toBe(42);
        expect(stats.average).toBe(42);
    });
});
 
describe('підрахунок і пошук за ідентифікатором', () => {
    it('countByCategory рахує за регіонами, враховуючи порожні', () => {
        expect(countByCategory(catalog)).toEqual({
            europe: 1,
            asia: 2,
            'north-america': 0,
            africa: 1,
        });
    });
 
    it('findById знаходить елемент або повертає undefined', () => {
        expect(findById(catalog, 'bali')?.title).toBe('Балі');
        expect(findById(catalog, 'atlantis')).toBeUndefined();
    });
 
    it.each([
        { id: 'rome', status: 'found' },
        { id: 'atlantis', status: 'not-found' },
        { id: null, status: 'not-found' },
    ])('lookupItem($id) → $status', ({ id, status }) => {
        expect(lookupItem(catalog, id).status).toBe(status);
    });
});
 