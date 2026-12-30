import { isFavoritesChange } from './favorites.js';
import { getLocalStorage, loadFavorites } from './storage.js';
export function watchFavorites(onChange) {
    window.addEventListener('storage', (event) => {
        if (isFavoritesChange(event.key)) {
            onChange(loadFavorites(getLocalStorage()));
        }
    });
}
//# sourceMappingURL=favorites-sync.js.map