import { describe, expect, it } from 'vitest';
import {
    DESTINATION_FORMS,
    buildDetailsUrl,
    formatAvailability,
    formatCategory,
    formatFavoritesCount,
    formatMonth,
    formatResultsCount,
    pluralize,
} from '../src/format.js';
 
describe('pluralize', () => {
    it.each([
        { count: 0, expected: 'напрямків' },
        { count: 1, expected: 'напрямок' },
        { count: 2, expected: 'напрямки' },
        { count: 4, expected: 'напрямки' },
        { count: 5, expected: 'напрямків' },
        { count: 11, expected: 'напрямків' },
        { count: 12, expected: 'напрямків' },
        { count: 21, expected: 'напрямок' },
        { count: 22, expected: 'напрямки' },
        { count: 25, expected: 'напрямків' },
        { count: 1.5, expected: 'напрямку' },
    ])('$count → $expected', ({ count, expected }) => {
        expect(pluralize(count, DESTINATION_FORMS)).toBe(expected);
    });
});
 
describe('підписи лічильників', () => {
    it.each([
        { count: 0, expected: 'У вибраному 0 напрямків' },
        { count: 1, expected: 'У вибраному 1 напрямок' },
        { count: 3, expected: 'У вибраному 3 напрямки' },
    ])('formatFavoritesCount($count)', ({ count, expected }) => {
        expect(formatFavoritesCount(count)).toBe(expected);
    });
 
    it('formatResultsCount підставляє правильну форму слова', () => {
        expect(formatResultsCount(1)).toBe('Знайдено 1 напрямок');
        expect(formatResultsCount(7)).toBe('Знайдено 7 напрямків');
    });
});
 
describe('назви', () => {
    it.each([
        { category: 'europe' as const, expected: 'Європа' },
        { category: 'asia' as const, expected: 'Азія' },
        { category: 'north-america' as const, expected: 'Північна Америка' },
        { category: 'africa' as const, expected: 'Африка' },
    ])('formatCategory($category)', ({ category, expected }) => {
        expect(formatCategory(category)).toBe(expected);
    });
 
    it('formatMonth дає назву місяця з великої літери', () => {
        expect(formatMonth(4)).toBe('Квітень');
        expect(formatMonth(12)).toBe('Грудень');
    });
 
    it('formatAvailability розрізняє два стани', () => {
        expect(formatAvailability(true)).toBe('Відкрито для туристів');
        expect(formatAvailability(false)).toBe('Тимчасово недоступно');
    });
});
 
describe('buildDetailsUrl', () => {
    it('кодує ідентифікатор у параметрах', () => {
        expect(buildDetailsUrl('new york', 'https://example.com/site/index.html')).toBe(
            'https://example.com/site/details.html?id=new+york',
        );
    });
});
 