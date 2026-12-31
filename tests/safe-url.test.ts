import { describe, expect, it } from 'vitest';
import { ALLOWED_PROTOCOLS, toSafeUrl } from '../src/safe-url.js';

const BASE = 'https://example.com/tourism-project/';

describe('toSafeUrl', () => {
    it('приймає абсолютну адресу https', () => {
        expect(toSafeUrl('https://maps.example.org/place?id=1', BASE)).toBe(
            'https://maps.example.org/place?id=1',
        );
    });

    it('приймає абсолютну адресу http', () => {
        expect(toSafeUrl('http://example.org/a', BASE)).toBe('http://example.org/a');
    });

    it('перетворює відносну адресу на абсолютну за базою', () => {
        expect(toSafeUrl('images/kyoto-960.webp', BASE)).toBe(
            'https://example.com/tourism-project/images/kyoto-960.webp',
        );
    });

    it('приймає адресу від кореня сайту', () => {
        expect(toSafeUrl('/images/a.webp', BASE)).toBe('https://example.com/images/a.webp');
    });

    it.each([
        'javascript:alert(1)',
        'JavaScript:alert(1)',
        'JAVASCRIPT:alert(1)',
        ' javascript:alert(1)',
        '\tjavascript:alert(1)',
        'java\nscript:alert(1)',
    ])('відхиляє javascript: у запису %j', (value) => {
        expect(toSafeUrl(value, BASE)).toBeNull();
    });

    it.each([
        'data:text/html,<script>alert(1)</script>',
        'DATA:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        'vbscript:msgbox(1)',
        'file:///etc/passwd',
        'blob:https://example.com/1',
    ])('відхиляє небезпечну схему %j', (value) => {
        expect(toSafeUrl(value, BASE)).toBeNull();
    });

    it.each(['', '   ', 'http://', 'https://exa mple.com'])(
        'відхиляє порожнє або некоректне значення %j',
        (value) => {
            expect(toSafeUrl(value, BASE)).toBeNull();
        },
    );

    it('відхиляє відносну адресу, якщо база некоректна', () => {
        expect(toSafeUrl('images/a.webp', 'не адреса')).toBeNull();
    });

    it('дозволяє лише http і https', () => {
        expect(ALLOWED_PROTOCOLS).toEqual(['https:', 'http:']);
    });
});
