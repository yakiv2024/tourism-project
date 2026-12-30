import { describe, expect, it } from 'vitest';
import { isFavoritesChange, toggleFavorite } from '../src/favorites.js';
import { FAVORITES_KEY } from '../src/storage.js';
 
describe('toggleFavorite', () => {
    it('додає відсутній і прибирає наявний ідентифікатор', () => {
        const added = toggleFavorite(new Set<string>(), 'rome');
        expect(added.has('rome')).toBe(true);
        expect(toggleFavorite(added, 'rome').has('rome')).toBe(false);
    });
 
    it('повертає нову множину й не змінює вхідну', () => {
        const original = new Set(['rome']);
        const next = toggleFavorite(original, 'kyoto');
        expect(next).not.toBe(original);
        expect(original.size).toBe(1);
        expect(next.size).toBe(2);
    });
});
 
describe('isFavoritesChange', () => {
    it.each([
        { key: FAVORITES_KEY, expected: true },
        { key: null, expected: true },
        { key: 'інший-ключ', expected: false },
    ])('ключ $key', ({ key, expected }) => {
        expect(isFavoritesChange(key)).toBe(expected);
    });
});
 