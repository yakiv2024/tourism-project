import { describe, expect, it } from 'vitest';
import { isDestination } from '../src/parse.js';
import { makeDestination } from './fixtures.js';

describe('isDestination: поля карти й координат', () => {
    it('приймає напрямок без цих полів', () => {
        expect(isDestination(makeDestination())).toBe(true);
    });

    it('приймає напрямок із посиланням і координатами', () => {
        const item = makeDestination({
            mapUrl: 'https://www.openstreetmap.org/?mlat=1&mlon=2',
            latitude: 1,
            longitude: 2,
        });
        expect(isDestination(item)).toBe(true);
    });

    it.each([
        { mapUrl: 5 },
        { latitude: '35' },
        { longitude: '135' },
        { latitude: Number.NaN },
        { longitude: null },
    ])('відхиляє некоректні типи %j', (patch) => {
        expect(isDestination({ ...makeDestination(), ...patch })).toBe(false);
    });
});
