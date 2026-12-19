import type { FilterState } from './types/filter-state.js';
import { requireElement } from './dom.js';
import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import {
    DEFAULT_STATE,
    buildStateUrl,
    readFilterState,
    readStateFromUrl,
    writeStateToForm,
} from './filters.js';
import { debounce } from './debounce.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { createLatestRequest } from './latest-request.js';
import { loadCatalog } from './catalog-loader.js';
import type { CatalogView } from './catalog-loader.js';
 
const form = requireElement('.filters', HTMLFormElement);
const list = requireElement('.catalog__list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
const status = requireElement('#results-status', HTMLParagraphElement);
const statsList = requireElement('.stats__list', HTMLDListElement);
 
const service = createMockService(readMockOptions(window.location.search));
const nextSignal = createLatestRequest();
const favorites = new Set<string>();
const view: CatalogView = { list, template, status, statsList, favorites };
 
let state = readStateFromUrl(window.location.search);
writeStateToForm(form, state);
 
function render(): Promise<void> {
    window.history.replaceState(null, '', buildStateUrl(state, window.location.href));
    return loadCatalog(service, view, state, nextSignal());
}
 
function setState(next: FilterState): void {
    state = next;
    void render();
}
 
function updateFromForm(): void {
    setState(readFilterState(new FormData(form)));
}
 
const updateFromSearch = debounce(updateFromForm, 250);
 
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
 
form.addEventListener('submit', (event) => {
    event.preventDefault();
    updateFromForm();
});
 
form.addEventListener('reset', () => {
    setState({ ...DEFAULT_STATE });
});
 
list.addEventListener('click', createCatalogClickHandler(list, {
    counter,
    favorites,
    onReset: () => form.reset(),
}));
 
updateFavoritesCounter(counter, favorites);
void render();
 