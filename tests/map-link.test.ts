import { describe, expect, it } from 'vitest';
import { createMapLink } from '../src/map-link.js';

const BASE = 'https://example.com/tourism-project/';

describe('createMapLink', () => {
    it('створює посилання з безпечними атрибутами', () => {
        const link = createMapLink('https://www.openstreetmap.org/?mlat=1&mlon=2', BASE, 'Карта');
        expect(link?.href).toBe('https://www.openstreetmap.org/?mlat=1&mlon=2');
        expect(link?.textContent).toBe('Карта');
        expect(link?.target).toBe('_blank');
        expect(link?.rel).toBe('noopener noreferrer');
    });

    it('повертає null без адреси', () => {
        expect(createMapLink(undefined, BASE, 'Карта')).toBeNull();
    });

    it.each([
        'javascript:alert(1)',
        'JavaScript:alert(1)',
        ' javascript:alert(1)',
        'data:text/html,x',
        '',
    ])('не створює посилання для %j', (value) => {
        expect(createMapLink(value, BASE, 'Карта')).toBeNull();
    });
});
