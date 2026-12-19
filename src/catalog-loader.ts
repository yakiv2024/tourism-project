import type { FilterState } from './types/filter-state.js';
import type { DestinationService } from './destination-service.js';
import type { Destination } from './types/destination.js';
import { applyCategoryAndSort, calculateStats, countByCategory } from './collection.js';
import { createErrorState, describeNoResults, renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { formatCategory, formatResultsCount } from './format.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
 
export const REQUEST_TIMEOUT_MS = 5000;
 
export interface CatalogView {
    list: HTMLUListElement;
    template: HTMLTemplateElement;
    status: HTMLElement;
    statsList: HTMLElement;
    favorites: ReadonlySet<string>;
}
 
export function showLoading(view: CatalogView): void {
    view.status.textContent = 'Завантаження…';
    view.list.setAttribute('aria-busy', 'true');
}
 
export function showItems(
    view: CatalogView,
    state: FilterState,
    found: readonly Destination[],
): void {
    const visible = applyCategoryAndSort(found, state);
    const categoryLabel = state.category === 'all' ? null : formatCategory(state.category);
    renderCatalog(view.list, visible, view.template, {
        query: state.query,
        favorites: view.favorites,
        emptyMessage: describeNoResults(state.query, categoryLabel),
        canReset: true,
    });
    renderStats(view.statsList, calculateStats(visible), countByCategory(visible));
    view.status.textContent = formatResultsCount(visible.length);
    view.list.removeAttribute('aria-busy');
}
 
export function showError(view: CatalogView, message: string): void {
    view.list.replaceChildren(createErrorState(message));
    renderStats(view.statsList, calculateStats([]), countByCategory([]));
    view.status.textContent = 'Каталог не завантажено';
    view.list.removeAttribute('aria-busy');
}
 
function describeError(error: unknown): string {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
        return 'Сервер відповідає занадто довго. Спробуйте оновити сторінку пізніше';
    }
    return 'Не вдалося завантажити каталог. Спробуйте оновити сторінку';
}
 
export async function loadCatalog(
    service: DestinationService,
    view: CatalogView,
    state: FilterState,
    signal: AbortSignal,
): Promise<void> {
    showLoading(view);
    const limited = withTimeout(signal, REQUEST_TIMEOUT_MS);
    try {
        const found = await service.searchDestinations(state.query, limited);
        signal.throwIfAborted();
        showItems(view, state, found);
    } catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        showError(view, describeError(error));
        console.error(error);
    }
}
 