import { applyCategoryAndSort, calculateStats, countByCategory } from './collection.js';
import { createErrorState, describeNoResults, renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { formatCategory, formatResultsCount } from './format.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
export const REQUEST_TIMEOUT_MS = 5000;
export function showLoading(view) {
    view.status.textContent = 'Завантаження…';
    view.list.setAttribute('aria-busy', 'true');
}
export function showItems(view, state, found) {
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
export function showError(view, message) {
    view.list.replaceChildren(createErrorState(message));
    renderStats(view.statsList, calculateStats([]), countByCategory([]));
    view.status.textContent = 'Каталог не завантажено';
    view.list.removeAttribute('aria-busy');
}
function describeError(error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
        return 'Сервер відповідає занадто довго. Спробуйте оновити сторінку пізніше';
    }
    return 'Не вдалося завантажити каталог. Спробуйте оновити сторінку';
}
export async function loadCatalog(service, view, state, signal) {
    showLoading(view);
    const limited = withTimeout(signal, REQUEST_TIMEOUT_MS);
    try {
        const found = await service.searchDestinations(state.query, limited);
        signal.throwIfAborted();
        showItems(view, state, found);
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        showError(view, describeError(error));
        console.error(error);
    }
}
//# sourceMappingURL=catalog-loader.js.map