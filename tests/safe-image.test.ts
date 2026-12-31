import { describe, expect, it } from 'vitest';
import { setImageSource } from '../src/safe-image.js';

describe('setImageSource', () => {
    it('задає src для відносної адреси', () => {
        const image = document.createElement('img');
        setImageSource(image, 'images/a.webp');
        expect(image.src).toBe(new URL('images/a.webp', document.baseURI).href);
    });

    it('задає src для адреси https', () => {
        const image = document.createElement('img');
        setImageSource(image, 'https://example.org/a.webp');
        expect(image.getAttribute('src')).toBe('https://example.org/a.webp');
    });

    it('прибирає src, якщо адреса небезпечна', () => {
        const image = document.createElement('img');
        image.setAttribute('src', 'old.png');
        setImageSource(image, 'javascript:alert(1)');
        expect(image.hasAttribute('src')).toBe(false);
    });
});
