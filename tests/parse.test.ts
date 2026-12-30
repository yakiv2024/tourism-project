import { describe, expect, it } from 'vitest';
import { ParseError } from '../src/errors.js';
import {
    isClimateRow,
    isDestination,
    isRecord,
    isReview,
    parseList,
    parseOne,
    parsePageResponse,
} from '../src/parse.js';
import { makeDestination } from './fixtures.js';
 
describe('isRecord', () => {
    it.each([
        { value: {}, expected: true },
        { value: { a: 1 }, expected: true },
        { value: [], expected: false },
        { value: null, expected: false },
        { value: 'text', expected: false },
        { value: 5, expected: false },
    ])('isRecord($value) → $expected', ({ value, expected }) => {
        expect(isRecord(value)).toBe(expected);
    });
});
 
describe('isDestination', () => {
    it('приймає повний напрямок', () => {
        expect(isDestination(makeDestination())).toBe(true);
    });
 
    it('приймає itemCode зі значенням null', () => {
        expect(isDestination(makeDestination({ itemCode: null }))).toBe(true);
    });
 
    it.each([
        { name: 'невідомий регіон', patch: { category: 'moon' } },
        { name: 'ціна не число', patch: { price: '100' } },
        { name: 'ціна NaN', patch: { price: Number.NaN } },
        { name: 'місяць поза діапазоном', patch: { bestMonth: 13 } },
        { name: 'bestMonths не масив', patch: { bestMonths: 'червень' } },
        { name: 'inStock не логічне', patch: { inStock: 'так' } },
        { name: 'клімат із неправильним рядком', patch: { climate: [{ month: 'Січень' }] } },
    ])('відхиляє: $name', ({ patch }) => {
        expect(isDestination({ ...makeDestination(), ...patch })).toBe(false);
    });
 
    it('відхиляє значення, що не є об’єктом', () => {
        expect(isDestination(null)).toBe(false);
        expect(isDestination('rome')).toBe(false);
    });
});
 
describe('isReview і isClimateRow', () => {
    const review = {
        id: 'r1',
        destinationId: 'rome',
        author: 'Олена',
        rating: 5,
        text: 'Чудова поїздка',
        date: '2026-05-01',
    };
 
    it('isReview приймає правильний відгук і відхиляє оцінку 6', () => {
        expect(isReview(review)).toBe(true);
        expect(isReview({ ...review, rating: 6 })).toBe(false);
    });
 
    it('isClimateRow перевіряє типи полів', () => {
        expect(isClimateRow({ month: 'Січень', temperature: -3, precipitation: 40 })).toBe(true);
        expect(isClimateRow({ month: 'Січень', temperature: '-3', precipitation: 40 })).toBe(false);
    });
});
 
describe('parseList і parseOne', () => {
    it('parseList залишає лише правильні елементи', () => {
        const json = JSON.stringify([makeDestination({ id: 'a' }), { id: 'broken' }, 5]);
        const result = parseList(json, isDestination);
        expect(result.map((item) => item.id)).toEqual(['a']);
    });
 
    it('parseList повертає порожній масив, коли відповідь не масив', () => {
        expect(parseList('{"data": []}', isDestination)).toEqual([]);
    });
 
    it('parseList кидає ParseError для неправильного JSON', () => {
        expect(() => parseList('{broken', isDestination)).toThrow(ParseError);
    });
 
    it('parseOne повертає null, коли вигляд не підходить', () => {
        expect(parseOne('{"id": 1}', isDestination)).toBeNull();
        expect(parseOne(JSON.stringify(makeDestination()), isDestination)?.id).toBe('test');
    });
});
 
describe('parsePageResponse', () => {
    const body = (patch: Record<string, unknown> = {}): string =>
        JSON.stringify({
            data: [makeDestination({ id: 'a' }), { broken: true }],
            first: 1,
            prev: null,
            next: 2,
            last: 3,
            pages: 3,
            items: 13,
            ...patch,
        });
 
    it('перетворює відповідь json-server на сторінку', () => {
        const page = parsePageResponse(body(), isDestination);
        expect(page?.page).toBe(1);
        expect(page?.pages).toBe(3);
        expect(page?.total).toBe(13);
        expect(page?.data.map((item) => item.id)).toEqual(['a']);
    });
 
    it('виводить номер сторінки з поля prev', () => {
        expect(parsePageResponse(body({ prev: 2 }), isDestination)?.page).toBe(3);
    });
 
    it.each([
        { name: 'data не масив', patch: { data: 'x' } },
        { name: 'pages від’ємне', patch: { pages: -1 } },
        { name: 'items дробове', patch: { items: 1.5 } },
        { name: 'prev не число', patch: { prev: 'a' } },
    ])('повертає null: $name', ({ patch }) => {
        expect(parsePageResponse(body(patch), isDestination)).toBeNull();
    });
 
    it('повертає null для масиву замість об’єкта', () => {
        expect(parsePageResponse('[]', isDestination)).toBeNull();
    });
});
 