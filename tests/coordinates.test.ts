import { describe, expect, it } from 'vitest';
import { formatCoordinates, isLatitude, isLongitude, readCoordinates } from '../src/coordinates.js';

describe('isLatitude', () => {
    it.each([0, 35.0116, -33.9249, 90, -90])('приймає %s', (value) => {
        expect(isLatitude(value)).toBe(true);
    });

    it.each([90.0001, -90.0001, 181, Number.NaN, Number.POSITIVE_INFINITY, '35', null, undefined])(
        'відхиляє %s',
        (value) => {
            expect(isLatitude(value)).toBe(false);
        },
    );
});

describe('isLongitude', () => {
    it.each([0, 135.7681, -122.4194, 180, -180])('приймає %s', (value) => {
        expect(isLongitude(value)).toBe(true);
    });

    it.each([180.0001, -180.0001, 360, Number.NaN, Number.NEGATIVE_INFINITY, '10', null])(
        'відхиляє %s',
        (value) => {
            expect(isLongitude(value)).toBe(false);
        },
    );
});

describe('readCoordinates', () => {
    it('повертає пару чисел у допустимих межах', () => {
        expect(readCoordinates({ latitude: 35.0116, longitude: 135.7681 })).toEqual({
            latitude: 35.0116,
            longitude: 135.7681,
        });
    });

    it('повертає null, якщо поля немає', () => {
        expect(readCoordinates({ latitude: 35 })).toBeNull();
        expect(readCoordinates({})).toBeNull();
    });

    it('повертає null для рядків замість чисел', () => {
        expect(readCoordinates({ latitude: '35', longitude: '135' })).toBeNull();
    });

    it('повертає null, якщо широта чи довгота поза межами', () => {
        expect(readCoordinates({ latitude: 91, longitude: 10 })).toBeNull();
        expect(readCoordinates({ latitude: 10, longitude: -181 })).toBeNull();
    });
});

describe('formatCoordinates', () => {
    it('позначає північ і схід', () => {
        const text = formatCoordinates({ latitude: 35.0116, longitude: 135.7681 });
        expect(text).toContain('пн. ш.');
        expect(text).toContain('сх. д.');
    });

    it('позначає південь і захід без мінуса', () => {
        const text = formatCoordinates({ latitude: -33.9249, longitude: -74.006 });
        expect(text).toContain('пд. ш.');
        expect(text).toContain('зх. д.');
        expect(text).not.toContain('-');
    });
});
