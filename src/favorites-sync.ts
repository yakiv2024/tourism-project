import { isFavoritesChange } from './favorites.js';
import { getLocalStorage, loadFavorites } from './storage.js';
 
export function watchFavorites(onChange: (favorites: ReadonlySet<string>) => void): void {
    window.addEventListener('storage', (event) => {
        if (isFavoritesChange(event.key)) {
            onChange(loadFavorites(getLocalStorage()));
        }
    });
}
 