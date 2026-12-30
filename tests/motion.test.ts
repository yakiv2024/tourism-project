import { describe, expect, it } from 'vitest';
import { buildTransitionName, shouldAnimate } from '../src/motion.js';
 
describe('shouldAnimate', () => {
    it.each([
        { supported: true, reduced: false, expected: true },
        { supported: true, reduced: true, expected: false },
        { supported: false, reduced: false, expected: false },
        { supported: false, reduced: true, expected: false },
    ])('підтримка $supported, зменшений рух $reduced', ({ supported, reduced, expected }) => {
        expect(shouldAnimate(supported, reduced)).toBe(expected);
    });
});
 
describe('buildTransitionName', () => {
    const escape = (value: string): string => value.replace(/[^a-z0-9_-]/gi, (char) => `\\${char}`);
 
    it.each([
        { id: 'c1', expected: 'item-c1' },
        { id: '1f3a', expected: 'item-1f3a' },
        { id: 'a b', expected: 'item-a\\ b' },
    ])('«$id»', ({ id, expected }) => {
        expect(buildTransitionName(id, escape)).toBe(expected);
    });
});
 