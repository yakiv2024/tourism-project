import { formatFavoritesCount } from './format.js';
import { watchFavorites } from './favorites-sync.js';
import { getLocalStorage, loadFavorites } from './storage.js';
import { initThemeSwitch } from './theme.js';
 
function showFavoritesCount(counter: HTMLElement, favorites: ReadonlySet<string>): void {
    counter.textContent = formatFavoritesCount(favorites.size);
}
 
const storage = getLocalStorage();
const counter = document.querySelector('#favorites-counter');
 
if (counter instanceof HTMLElement) {
    showFavoritesCount(counter, loadFavorites(storage));
    watchFavorites((favorites) => {
        showFavoritesCount(counter, favorites);
    });
}
 
const themeGroup = document.querySelector('#theme-switch');
const themeStatus = document.querySelector('#theme-status');
 
if (themeGroup instanceof HTMLElement && themeStatus instanceof HTMLElement) {
    initThemeSwitch(themeGroup, themeStatus, document.documentElement, storage);
}
 