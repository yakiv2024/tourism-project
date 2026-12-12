// точка входу каталогу: стан, обробники форми й одна функція оновлення
import type { FilterState } from './types/filter-state.js';
import { destinations } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog, describeNoResults } from './catalog.js';
import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import {
    DEFAULT_STATE,
    buildStateUrl,
    readFilterState,
    readStateFromUrl,
    writeStateToForm,
} from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
import { formatCategory, formatResultsCount } from './format.js';
 
const form = requireElement('.filters', HTMLFormElement);
const list = requireElement('.catalog__list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
const status = requireElement('#results-status', HTMLParagraphElement);
const statsList = requireElement('.stats__list', HTMLDListElement);
 
const favorites = new Set<string>();
let state = readStateFromUrl(window.location.search);
writeStateToForm(form, state);
 
function update(): void {
    const visible = applyFilters(destinations, state);
    const categoryLabel = state.category === 'all' ? null : formatCategory(state.category);
    renderCatalog(list, visible, template, {
        query: state.query,
        favorites,
        emptyMessage: destinations.length === 0
            ? 'У каталозі поки немає напрямків.'
            : describeNoResults(state.query, categoryLabel),
        canReset: destinations.length > 0,
    });
    renderStats(statsList, calculateStats(visible), countByCategory(visible));
    status.textContent = formatResultsCount(visible.length);
    window.history.replaceState(null, '', buildStateUrl(state, window.location.href));
}
 
function setState(next: FilterState): void {
    state = next;
    update();
}
 
function updateFromForm(): void {
    setState(readFilterState(new FormData(form)));
}
 
const updateFromSearch = debounce(updateFromForm, 250);
 
// пошук чекає паузи у введенні, регіон і сортування застосовуються одразу
form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        updateFromSearch();
    }
});
 
form.addEventListener('change', (event) => {
    const target = event.target;
    const isFilterControl = target instanceof HTMLInputElement || target instanceof HTMLSelectElement;
    if (isFilterControl && target.name !== 'query') {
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
 
list.addEventListener('click', createCatalogClickHandler(list, {
    counter,
    favorites,
    onReset: () => form.reset(),
}));
 
updateFavoritesCounter(counter, favorites);
update();
 