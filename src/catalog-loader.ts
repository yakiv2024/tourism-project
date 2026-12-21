import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Destination } from './types/destination.js';
import type { DestinationService } from './destination-service.js';
import type { CatalogView } from './catalog-view.js';
import { renderCatalogState, setLoadingStatus } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { toErrorState } from './load-state.js';
import { retry } from './retry.js';
 
export async function loadCatalog(
    service: DestinationService,
    view: CatalogView,
    query: CatalogQuery,
    signal: AbortSignal,
): Promise<Page<Destination> | null> {
    renderCatalogState(view, { status: 'loading' }, query);
    try {
        const page = await retry(
            (attempt) => {
                setLoadingStatus(view, attempt, RETRY_ATTEMPTS);
                return service.getPage(query, withTimeout(signal, REQUEST_TIMEOUT_MS));
            },
            { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal },
        );
        signal.throwIfAborted();
        renderCatalogState(
            view,
            page.total === 0 ? { status: 'empty' } : { status: 'success', data: page },
            { ...query, page: page.page },
        );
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
 