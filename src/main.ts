import type { CatalogQuery } from './types/catalog-query.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import { requireElement } from './dom.js';
import { createCatalogClickHandler, syncFavoriteButtons, updateFavoritesCounter } from './actions.js';
import { buildCatalogHref, readCatalogQuery } from './catalog-query.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { debounce } from './debounce.js';
import { readMockOptions } from './mock-service.js';
import { createService } from './create-service.js';
import { readDataSource } from './config.js';
import { createLatestRequest } from './latest-request.js';
import { loadCatalog } from './catalog-loader.js';
import type { CatalogView } from './catalog-view.js';
import { hideNotice, showNoticeFromUrl, showNoticeText } from './notice.js';
import { STORAGE_FAILED_MESSAGE } from './favorites.js';
import { watchFavorites } from './favorites-sync.js';
import { getLocalStorage, loadFavorites, saveFavorites } from './storage.js';
 
const form = requireElement('.filters', HTMLFormElement);
const list = requireElement('.catalog__list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
const status = requireElement('#results-status', HTMLParagraphElement);
const statsList = requireElement('.stats__list', HTMLDListElement);
const empty = requireElement('#catalog-empty', HTMLElement);
const emptyText = requireElement('#catalog-empty-text', HTMLParagraphElement);
const error = requireElement('#catalog-error', HTMLElement);
const errorText = requireElement('#catalog-error-text', HTMLParagraphElement);
const resetButton = requireElement('#catalog-reset', HTMLButtonElement);
const retryButton = requireElement('#catalog-retry', HTMLButtonElement);
const notice = requireElement('#notice', HTMLParagraphElement);
const pagination = requireElement('#pagination', HTMLElement);
const heading = requireElement('#catalog-title', HTMLHeadingElement);
 
const service = createService(
    readDataSource(new URL(window.location.href)),
    readMockOptions(window.location.search),
);
const nextSignal = createLatestRequest();
const storage = getLocalStorage();
let favorites = loadFavorites(storage);
const view: CatalogView = {
    list,
    template,
    status,
    statsList,
    favorites,
    empty,
    emptyText,
    error,
    errorText,
    retryButton,
    pagination,
    path: window.location.pathname,
};
 
showNoticeFromUrl(notice);
 
let query = readCatalogQuery(new URLSearchParams(window.location.search));
fillFilterForm(form, query);
 
async function show(animate: boolean): Promise<void> {
    const page = await loadCatalog(service, view, query, nextSignal(), animate);
    if (page !== null && page.page !== query.page) {
        query = { ...query, page: page.page };
        window.history.replaceState(null, '', buildCatalogHref(view.path, query));
    }
}
 
function navigate(next: CatalogQuery, mode: 'push' | 'replace'): Promise<void> {
    query = next;
    const href = buildCatalogHref(view.path, next);
    if (mode === 'push') {
        window.history.pushState(null, '', href);
    } else {
        window.history.replaceState(null, '', href);
    }
    return show(true);
}
 
const updateFromSearch = debounce(() => {
    void navigate(readQueryFromForm(new FormData(form)), 'replace');
}, 250);
 
form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        updateFromSearch();
    }
});
 
form.addEventListener('change', (event) => {
    const target = event.target;
    const isFilterControl = target instanceof HTMLInputElement || target instanceof HTMLSelectElement;
    if (isFilterControl && target.name !== 'query') {
        void navigate(readQueryFromForm(new FormData(form)), 'push');
    }
});
 
form.addEventListener('submit', (event) => {
    event.preventDefault();
    void navigate(readQueryFromForm(new FormData(form)), 'push');
});
 
form.addEventListener('reset', () => {
    void navigate({ ...DEFAULT_QUERY }, 'push');
});
 
resetButton.addEventListener('click', () => form.reset());
 
pagination.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0
        || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return;
    }
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (link === null) {
        return;
    }
    event.preventDefault();
    const next = readCatalogQuery(new URL(link.href).searchParams);
    void navigate(next, 'push').then(() => heading.focus());
});
 
window.addEventListener('popstate', () => {
    query = readCatalogQuery(new URLSearchParams(window.location.search));
    fillFilterForm(form, query);
    void show(true);
});
 
retryButton.addEventListener('click', () => {
    void show(false);
});
 
function applyFavorites(next: ReadonlySet<string>): void {
    favorites = next;
    view.favorites = next;
    updateFavoritesCounter(counter, next);
    syncFavoriteButtons(list, next);
}
 
list.addEventListener('click', createCatalogClickHandler(list, {
    getFavorites: () => favorites,
    onFavoritesChange: (next) => {
        applyFavorites(next);
        if (saveFavorites(storage, next)) {
            hideNotice(notice);
        } else {
            showNoticeText(notice, STORAGE_FAILED_MESSAGE);
        }
    },
    onReset: () => form.reset(),
}));
 
watchFavorites(applyFavorites);
 
updateFavoritesCounter(counter, favorites);
void show(false);
 