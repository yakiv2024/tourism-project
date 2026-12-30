import { afterEach, describe, expect, it } from 'vitest';
import { watchFavorites } from '../src/favorites-sync.js';
import { FAVORITES_KEY, THEME_KEY } from '../src/storage.js';

afterEach(() => {
    localStorage.clear();
});

describe('watchFavorites', () => {
    it('викликає обробник із актуальним вибраним, коли змінився потрібний ключ', () => {
        const received: string[][] = [];
        watchFavorites((favorites) => {
            received.push([...favorites]);
        });
        localStorage.setItem(FAVORITES_KEY, '["rome","kyoto"]');
        window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_KEY }));
        expect(received).toEqual([['rome', 'kyoto']]);
    });

    it('ігнорує зміну чужого ключа', () => {
        const received: string[][] = [];
        watchFavorites((favorites) => {
            received.push([...favorites]);
        });
        window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY }));
        expect(received).toEqual([]);
    });

    it('очищення сховища (ключ null) дає порожнє вибране', () => {
        const received: number[] = [];
        watchFavorites((favorites) => {
            received.push(favorites.size);
        });
        window.dispatchEvent(new StorageEvent('storage', { key: null }));
        expect(received).toEqual([0]);
    });
});
