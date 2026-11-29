// точка входу каталогу: стан, обробники форми й одна функція оновлення
import { destinations } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import {
    CATEGORIES,
    DEFAULT_STATE,
    buildStateUrl,
    readFilterState,
    readStateFromUrl,
    writeStateToForm,
} from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
import { formatResultsCount } from './format.js';
 
const form = requireElement('.filters');
const list = requireElement('.catalog__list');
const template = requireElement('#card-template');
const counter = requireElement('#favorites-counter');
const status = requireElement('#results-status');
const statsList = requireElement('.stats__list');
 
let state = readStateFromUrl(window.location.search);
writeStateToForm(form, state);
 
function update() {
    const visible = applyFilters(destinations, state);
    renderCatalog(list, visible, template);
    renderStats(statsList, calculateStats(visible), countByCategory(visible, CATEGORIES));
    status.textContent = formatResultsCount(visible.length);
    updateFavoritesCounter(list, counter);
    window.history.replaceState(null, '', buildStateUrl(state, window.location.href));
}
 
function setState(next) {
    state = next;
    update();
}
 
function updateFromForm() {
    setState(readFilterState(form));
}
 
const updateFromSearch = debounce(updateFromForm, 250);
 
// пошук чекає паузи у введенні, регіон і сортування застосовуються одразу
form.addEventListener('input', (event) => {
    if (event.target.name === 'query') {
        updateFromSearch();
    }
});
 
form.addEventListener('change', (event) => {
    if (event.target.name !== 'query') {
        updateFromForm();
    }
});
 
// Enter у пошуку не перезавантажує сторінку
form.addEventListener('submit', (event) => {
    event.preventDefault();
    updateFromForm();
});
 
// під час reset поля ще містять старі значення, тому беремо DEFAULT_STATE
form.addEventListener('reset', () => {
    setState({ ...DEFAULT_STATE });
});
 
list.addEventListener('click', createCatalogClickHandler(counter));
 
update();
 