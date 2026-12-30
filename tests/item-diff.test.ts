import { describe, expect, it } from 'vitest';
import { diffItem, isEmptyPatch, isSameValue } from '../src/item-diff.js';
import { makeDestination, makeNewDestination } from './fixtures.js';
 
describe('isSameValue', () => {
    it.each([
        { a: 1, b: 1, expected: true },
        { a: [1, 2], b: [1, 2], expected: true },
        { a: [1, 2], b: [2, 1], expected: false },
        { a: 'a', b: 'b', expected: false },
        { a: null, b: null, expected: true },
    ])('$a і $b', ({ a, b, expected }) => {
        expect(isSameValue(a, b)).toBe(expected);
    });
});
 
describe('diffItem', () => {
    const original = makeDestination();
 
    it('для однакових даних дає порожню заміну', () => {
        expect(isEmptyPatch(diffItem(original, makeNewDestination()))).toBe(true);
    });
 
    it('містить лише змінені поля', () => {
        const patch = diffItem(original, makeNewDestination({ price: 999, bestMonths: [1, 2] }));
        expect(patch).toEqual({ price: 999, bestMonths: [1, 2] });
        expect(isEmptyPatch(patch)).toBe(false);
    });
});
 