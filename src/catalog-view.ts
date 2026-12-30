import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Destination } from './types/destination.js';
import type { LoadState } from './load-state.js';
import { calculateStats, countByCategory } from './collection.js';
import { describeNoResults, renderCatalog } from './catalog.js';
import { renderPagination } from './pagination-view.js';
import { renderStats } from './stats.js';
import { formatCategory, formatResultsCount } from './format.js';

export const SKELETON_COUNT = 6;

export interface CatalogView {
    list: HTMLUListElement;
    template: HTMLTemplateElement;
    status: HTMLElement;
    statsList: HTMLElement;
    favorites: ReadonlySet<string>;
    plan: readonly string[];
    empty: HTMLElement;
    emptyText: HTMLElement;
    error: HTMLElement;
    errorText: HTMLElement;
    retryButton: HTMLButtonElement;
    pagination: HTMLElement;
    path: string;
}

export function createSkeleton(): HTMLLIElement {
    const item = document.createElement('li');
    item.className = 'catalog__item catalog__item--skeleton';
    item.setAttribute('aria-hidden', 'true');
    for (const part of ['media', 'title', 'line', 'line-short']) {
        const block = document.createElement('div');
        block.className = `skeleton skeleton--${part}`;
        item.append(block);
    }
    return item;
}

export function setLoadingStatus(view: CatalogView, attempt: number, attempts: number): void {
    view.status.textContent =
        attempt > 1 ? `Повторна спроба ${attempt} з ${attempts}…` : 'Завантаження…';
}

export function describePage(page: Page<Destination>): string {
    const found = formatResultsCount(page.total);
    return page.pages > 1 ? `${found}, сторінка ${page.page} з ${page.pages}` : found;
}

function clearStats(view: CatalogView): void {
    renderStats(view.statsList, calculateStats([]), countByCategory([]));
}

export function renderCatalogState(
    view: CatalogView,
    state: LoadState<Page<Destination>>,
    filter: CatalogQuery,
): void {
    view.empty.hidden = true;
    view.error.hidden = true;
    if (state.status !== 'success' && state.status !== 'loading') {
        renderPagination(view.pagination, filter, 1, view.path);
    }
    switch (state.status) {
        case 'loading': {
            const skeletons = Array.from({ length: SKELETON_COUNT }, createSkeleton);
            view.list.replaceChildren(...skeletons);
            view.list.setAttribute('aria-busy', 'true');
            view.status.textContent = 'Завантаження…';
            break;
        }
        case 'success': {
            const visible = state.data.data;
            renderCatalog(view.list, visible, view.template, {
                query: filter.query,
                favorites: view.favorites,
                plan: view.plan,
            });
            renderStats(view.statsList, calculateStats(visible), countByCategory(visible));
            renderPagination(
                view.pagination,
                { ...filter, page: state.data.page },
                state.data.pages,
                view.path,
            );
            view.status.textContent = describePage(state.data);
            view.list.removeAttribute('aria-busy');
            break;
        }
        case 'empty': {
            const categoryLabel =
                filter.category === 'all' ? null : formatCategory(filter.category);
            view.emptyText.textContent = describeNoResults(filter.query, categoryLabel);
            view.empty.hidden = false;
            view.list.replaceChildren();
            clearStats(view);
            view.status.textContent = formatResultsCount(0);
            view.list.removeAttribute('aria-busy');
            break;
        }
        case 'error': {
            view.errorText.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            view.error.hidden = false;
            view.list.replaceChildren();
            clearStats(view);
            view.status.textContent = 'Каталог не завантажено';
            view.list.removeAttribute('aria-busy');
            break;
        }
        default: {
            const unreachable: never = state;
            throw new Error(`Невідомий стан ${JSON.stringify(unreachable)}`);
        }
    }
}
