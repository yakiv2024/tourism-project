import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Destination } from './types/destination.js';
import type { DestinationService } from './destination-service.js';
import type { CatalogView } from './catalog-view.js';
import { renderCatalogState, setLoadingStatus } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import type { LoadState } from './load-state.js';
import { toErrorState } from './load-state.js';
import { retry } from './retry.js';
import { updateWithTransition } from './motion.js';

export async function loadCatalog(
    service: DestinationService,
    view: CatalogView,
    query: CatalogQuery,
    signal: AbortSignal,
    animate = false,
): Promise<Page<Destination> | null> {
    const hasCards =
        view.list.querySelector('.catalog__item:not(.catalog__item--skeleton)') !== null;
    if (animate && hasCards) {
        view.list.setAttribute('aria-busy', 'true');
        view.status.textContent = 'Завантаження…';
    } else {
        renderCatalogState(view, { status: 'loading' }, query);
    }
    try {
        const page = await retry(
            (attempt) => {
                setLoadingStatus(view, attempt, RETRY_ATTEMPTS);
                return service.getPage(query, withTimeout(signal, REQUEST_TIMEOUT_MS));
            },
            { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal },
        );
        signal.throwIfAborted();
        const state: LoadState<Page<Destination>> =
            page.total === 0 ? { status: 'empty' } : { status: 'success', data: page };
        const finalQuery = { ...query, page: page.page };
        const render = (): void => {
            renderCatalogState(view, state, finalQuery);
        };
        if (animate) {
            await updateWithTransition(render);
        } else {
            render();
        }
        return page;
    } catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return null;
        }
        renderCatalogState(view, toErrorState(error), query);
        console.error(error);
        return null;
    }
}
