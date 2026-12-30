import { describe, expect, it } from 'vitest';
import {
    describeHighlight,
    findMonth,
    isClimateFilter,
    monthsForFilter,
} from '../src/climate-highlight.js';
 
describe('фільтр клімату', () => {
    it.each([
        { value: 'best', expected: true },
        { value: 'winter', expected: true },
        { value: 'none', expected: true },
        { value: 'all', expected: false },
    ])('isClimateFilter(«$value»)', ({ value, expected }) => {
        expect(isClimateFilter(value)).toBe(expected);
    });
 
    it.each([
        { filter: 'best' as const, expected: [3, 4, 5] },
        { filter: 'winter' as const, expected: [12, 1, 2] },
        { filter: 'summer' as const, expected: [6, 7, 8] },
        { filter: 'none' as const, expected: [] },
    ])('monthsForFilter($filter)', ({ filter, expected }) => {
        expect(monthsForFilter(filter, [3, 4, 5])).toEqual(expected);
    });
 
    it('findMonth знаходить місяць за назвою і ігнорує пробіли', () => {
        expect(findMonth('Квітень')).toBe(4);
        expect(findMonth('  Липень ')).toBe(7);
        expect(findMonth('Невідомий')).toBeNull();
    });
 
    it('describeHighlight складає повідомлення для двох станів', () => {
        expect(describeHighlight([])).toBe('У таблиці немає місяців, які потрібно підсвітити.');
        expect(describeHighlight(['Квітень', 'Липень'])).toBe('Підсвічено: Квітень, Липень.');
    });
});
 