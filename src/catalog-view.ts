import type { FilterState } from './types/filter-state.js';
import type { Destination } from './types/destination.js';
import type { LoadState } from './load-state.js';
import { applyCategoryAndSort, calculateStats, countByCategory } from './collection.js';
import { describeNoResults, renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { formatCategory, formatResultsCount } from './format.js';
 
export const SKELETON_COUNT = 6;
 
export interface CatalogView {
    list: HTMLUListElement;
    template: HTMLTemplateElement;
    status: HTMLElement;
    statsList: HTMLElement;
    favorites: ReadonlySet<string>;
    empty: HTMLElement;
    emptyText: HTMLElement;
    error: HTMLElement;
    errorText: HTMLElement;
    retryButton: HTMLButtonElement;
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
    view.status.textContent = attempt > 1
        ? `Повторна спроба ${attempt} з ${attempts}…`
        : 'Завантаження…';
}
 
function clearStats(view: CatalogView): void {
    renderStats(view.statsList, calculateStats([]), countByCategory([]));
}
 
export function renderCatalogState(
    view: CatalogView,
    state: LoadState<readonly Destination[]>,
    filter: FilterState,
): void {
    view.empty.hidden = true;
    view.error.hidden = true;
    switch (state.status) {
        case 'loading': {
            const skeletons = Array.from({ length: SKELETON_COUNT }, createSkeleton);
            view.list.replaceChildren(...skeletons);
            view.list.setAttribute('aria-busy', 'true');
            view.status.textContent = 'Завантаження…';
            break;
        }
        case 'success': {
            const visible = applyCategoryAndSort(state.data, filter);
            if (visible.length === 0) {
                renderCatalogState(view, { status: 'empty' }, filter);
                break;
            }
            renderCatalog(view.list, visible, view.template, {
                query: filter.query,
                favorites: view.favorites,
            });
            renderStats(view.statsList, calculateStats(visible), countByCategory(visible));
            view.status.textContent = formatResultsCount(visible.length);
            view.list.removeAttribute('aria-busy');
            break;
        }
        case 'empty': {
            const categoryLabel = filter.category === 'all' ? null : formatCategory(filter.category);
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
 