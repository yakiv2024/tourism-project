import { formatFavoritesCount } from './format.js';
import { watchFavorites } from './favorites-sync.js';
import { getLocalStorage, loadFavorites } from './storage.js';
 
function showFavoritesCount(counter: HTMLElement, favorites: ReadonlySet<string>): void {
    counter.textContent = formatFavoritesCount(favorites.size);
}
 
const counter = document.querySelector('#favorites-counter');
 
if (counter instanceof HTMLElement) {
    showFavoritesCount(counter, loadFavorites(getLocalStorage()));
    watchFavorites((favorites) => {
        showFavoritesCount(counter, favorites);
    });
}
 