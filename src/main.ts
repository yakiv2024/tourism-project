import type { CatalogQuery } from './types/catalog-query.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import { requireElement } from './dom.js';
import {
    createCatalogClickHandler,
    syncFavoriteButtons,
    syncPlanButtons,
    updateFavoritesCounter,
} from './actions.js';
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
import { getLocalStorage, loadFavorites, loadPlan, saveFavorites, savePlan } from './storage.js';
import {
    PLAN_STORAGE_FAILED_MESSAGE,
    isPlanMove,
    movePlanItem,
    removeFromPlan,
    togglePlan,
} from './plan.js';
import { watchPlan } from './plan-sync.js';
import { loadMissingTitles } from './plan-titles.js';
import { announceMove, announceRemoval, focusAfterMove, renderPlan } from './plan-view.js';
import type { PlanView } from './plan-view.js';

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
const planView: PlanView = {
    list: requireElement('#plan-list', HTMLOListElement),
    empty: requireElement('#plan-empty', HTMLParagraphElement),
    status: requireElement('#plan-status', HTMLParagraphElement),
};
const planHeading = requireElement('#plan-title', HTMLHeadingElement);

const service = createService(
    readDataSource(new URL(window.location.href)),
    readMockOptions(window.location.search),
);
const nextSignal = createLatestRequest();
const storage = getLocalStorage();
let favorites = loadFavorites(storage);
let plan = loadPlan(storage);
const titles = new Map<string, string>();
const view: CatalogView = {
    list,
    template,
    status,
    statsList,
    favorites,
    plan,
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
    const isFilterControl =
        target instanceof HTMLInputElement || target instanceof HTMLSelectElement;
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

resetButton.addEventListener('click', () => {
    form.reset();
});

pagination.addEventListener('click', (event) => {
    if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return;
    }
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (link === null) {
        return;
    }
    event.preventDefault();
    const next = readCatalogQuery(new URL(link.href).searchParams);
    void navigate(next, 'push').then(() => {
        heading.focus();
    });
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

function applyPlan(next: readonly string[]): void {
    plan = next;
    view.plan = next;
    syncPlanButtons(list, next);
    renderPlan(planView, next, titles);
}

function refreshPlan(next: readonly string[]): void {
    plan = next;
    view.plan = next;
    syncPlanButtons(list, next);
    void loadMissingTitles(service, next, titles).then(() => {
        renderPlan(planView, plan, titles);
    });
}

function persistPlan(next: readonly string[]): void {
    applyPlan(next);
    if (savePlan(storage, next)) {
        hideNotice(notice);
    } else {
        showNoticeText(notice, PLAN_STORAGE_FAILED_MESSAGE);
    }
}

planView.list.addEventListener('click', (event) => {
    const button =
        event.target instanceof Element ? event.target.closest('button[data-action]') : null;
    const item = button?.closest('.plan__item');
    const id = item instanceof HTMLElement ? item.dataset.id : undefined;
    if (!(button instanceof HTMLButtonElement) || id === undefined) {
        return;
    }
    const title = titles.get(id) ?? id;
    const action = button.dataset.action ?? '';
    if (action === 'plan-remove') {
        const index = plan.indexOf(id);
        persistPlan(removeFromPlan(plan, id));
        announceRemoval(planView, title);
        const next =
            planView.list.querySelectorAll<HTMLButtonElement>('[data-action="plan-remove"]')[
                index
            ] ?? planView.list.querySelector<HTMLButtonElement>('[data-action="plan-remove"]');
        (next ?? planHeading).focus();
        return;
    }
    const move = action.replace('plan-', '');
    if (isPlanMove(move)) {
        persistPlan(movePlanItem(plan, id, move));
        announceMove(planView, title, plan, id);
        focusAfterMove(planView.list, id, move);
    }
});

list.addEventListener(
    'click',
    createCatalogClickHandler(list, {
        getFavorites: () => favorites,
        onFavoritesChange: (next) => {
            applyFavorites(next);
            if (saveFavorites(storage, next)) {
                hideNotice(notice);
            } else {
                showNoticeText(notice, STORAGE_FAILED_MESSAGE);
            }
        },
        onPlanToggle: (id, title) => {
            titles.set(id, title);
            persistPlan(togglePlan(plan, id));
        },
        onReset: () => {
            form.reset();
        },
    }),
);

watchFavorites(applyFavorites);
watchPlan(refreshPlan);
refreshPlan(plan);

updateFavoritesCounter(counter, favorites);
void show(false);
