import { describe, expect, it } from 'vitest';
import { isCategory, isCategoryFilter, isMonth, isRating, isSortKey } from '../src/guards.js';
 
describe('охоронці типів', () => {
    it.each([
        { value: 'europe', expected: true },
        { value: 'north-america', expected: true },
        { value: 'antarctica', expected: false },
        { value: 'all', expected: false },
        { value: '', expected: false },
    ])('isCategory(«$value») → $expected', ({ value, expected }) => {
        expect(isCategory(value)).toBe(expected);
    });
 
    it.each([
        { value: 'all', expected: true },
        { value: 'asia', expected: true },
        { value: 'moon', expected: false },
    ])('isCategoryFilter(«$value») → $expected', ({ value, expected }) => {
        expect(isCategoryFilter(value)).toBe(expected);
    });
 
    it.each([
        { value: 'price-asc', expected: true },
        { value: 'date-desc', expected: true },
        { value: 'random', expected: false },
    ])('isSortKey(«$value») → $expected', ({ value, expected }) => {
        expect(isSortKey(value)).toBe(expected);
    });
 
    it.each([
        { value: 1, expected: true },
        { value: 12, expected: true },
        { value: 0, expected: false },
        { value: 13, expected: false },
        { value: 2.5, expected: false },
    ])('isMonth($value) → $expected', ({ value, expected }) => {
        expect(isMonth(value)).toBe(expected);
    });
 
    it.each([
        { value: 1, expected: true },
        { value: 5, expected: true },
        { value: 6, expected: false },
    ])('isRating($value) → $expected', ({ value, expected }) => {
        expect(isRating(value)).toBe(expected);
    });
});
 