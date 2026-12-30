import { describe, expect, it } from 'vitest';
import {
    minTrimmedLength,
    requiredTrimmed,
    validateAfterStart,
    validateAtLeastOne,
    validateCodeForOpen,
    validateFutureDate,
    validateNotInFuture,
    validatePositive,
    validateTitleUnique,
} from '../src/validators.js';
import type { ValidationContext } from '../src/types/validation.js';
import { makeCatalog } from './fixtures.js';
 
function makeContext(overrides: Partial<ValidationContext> = {}): ValidationContext {
    return {
        items: makeCatalog(),
        currentId: null,
        today: '2026-06-15',
        values: {},
        ...overrides,
    };
}
 
describe('minTrimmedLength', () => {
    const rule = minTrimmedLength(3);
 
    it.each([
        { value: '', valid: true },
        { value: 'ab', valid: false },
        { value: '  ab  ', valid: false },
        { value: 'abc', valid: true },
        { value: ' abc ', valid: true },
    ])('«$value» дійсне: $valid', ({ value, valid }) => {
        expect(rule(value, makeContext()) === '').toBe(valid);
    });
});
 
describe('requiredTrimmed', () => {
    it('повертає повідомлення для порожнього й пробільного рядка', () => {
        const rule = requiredTrimmed('Обов’язкове поле');
        expect(rule('', makeContext())).toBe('Обов’язкове поле');
        expect(rule('   ', makeContext())).toBe('Обов’язкове поле');
        expect(rule('текст', makeContext())).toBe('');
    });
});
 
describe('validateTitleUnique', () => {
    it.each([
        { value: 'рим', currentId: null, duplicate: true },
        { value: '  РИМ ', currentId: null, duplicate: true },
        { value: 'Рим', currentId: 'rome', duplicate: false },
        { value: 'Лісабон', currentId: null, duplicate: false },
        { value: '', currentId: null, duplicate: false },
    ])(
        '«$value», поточний $currentId → дублікат: $duplicate',
        ({ value, currentId, duplicate }) => {
            const message = validateTitleUnique(value, makeContext({ currentId }));
            expect(message !== '').toBe(duplicate);
        },
    );
});
 
describe('правила дат і чисел', () => {
    it.each([
        { value: '2026-06-15', valid: true },
        { value: '2026-06-16', valid: false },
        { value: '', valid: true },
    ])('validateNotInFuture: $value', ({ value, valid }) => {
        expect(validateNotInFuture(value, makeContext()) === '').toBe(valid);
    });
 
    it.each([
        { value: '2026-06-16', valid: true },
        { value: '2026-06-15', valid: false },
        { value: '', valid: true },
    ])('validateFutureDate: $value', ({ value, valid }) => {
        expect(validateFutureDate(value, makeContext()) === '').toBe(valid);
    });
 
    it.each([
        { value: '10', valid: true },
        { value: '0', valid: false },
        { value: '-5', valid: false },
        { value: '', valid: true },
    ])('validatePositive: «$value»', ({ value, valid }) => {
        expect(validatePositive(value, makeContext()) === '').toBe(valid);
    });
});
 
describe('залежні правила', () => {
    it('validateCodeForOpen вимагає код лише для відкритого напрямку', () => {
        const open = makeContext({ values: { inStock: true } });
        const closed = makeContext({ values: { inStock: false } });
        expect(validateCodeForOpen('', open)).not.toBe('');
        expect(validateCodeForOpen('JP-001', open)).toBe('');
        expect(validateCodeForOpen('', closed)).toBe('');
    });
 
    it.each([
        { start: '2026-07-01', end: '2026-07-10', valid: true },
        { start: '2026-07-10', end: '2026-07-10', valid: false },
        { start: '2026-07-10', end: '2026-07-01', valid: false },
        { start: '', end: '2026-07-01', valid: true },
    ])('виїзд $start, повернення $end', ({ start, end, valid }) => {
        const context = makeContext({ values: { tripStart: start } });
        expect(validateAfterStart(end, context) === '').toBe(valid);
    });
 
    it('validateAtLeastOne вимагає хоча б одне значення', () => {
        const rule = validateAtLeastOne('Оберіть місяць');
        expect(rule([], makeContext())).toBe('Оберіть місяць');
        expect(rule(['4'], makeContext())).toBe('');
    });
});
 