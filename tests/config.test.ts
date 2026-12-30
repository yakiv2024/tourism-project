import { describe, expect, it } from 'vitest';
import { readDataSource } from '../src/config.js';

describe('readDataSource', () => {
    it.each([
        { href: 'http://localhost:5173/index.html', expected: 'api' },
        { href: 'http://127.0.0.1:5500/index.html', expected: 'api' },
        { href: 'https://yakiv2024.github.io/tourism-project/', expected: 'mock' },
        { href: 'http://localhost:5173/?source=mock', expected: 'mock' },
        { href: 'https://example.com/?source=api', expected: 'api' },
        { href: 'http://localhost:5173/?source=other', expected: 'api' },
    ])('$href → $expected', ({ href, expected }) => {
        expect(readDataSource(new URL(href))).toBe(expected);
    });
});
