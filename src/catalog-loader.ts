import type { FilterState } from './types/filter-state.js';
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
    filter: FilterState,
    signal: AbortSignal,
): Promise<void> {
    renderCatalogState(view, { status: 'loading' }, filter);
    try {
        const found = await retry(
            (attempt) => {
                setLoadingStatus(view, attempt, RETRY_ATTEMPTS);
                return service.searchDestinations(
                    filter.query,
                    withTimeout(signal, REQUEST_TIMEOUT_MS),
                );
            },
            { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS, signal },
        );
        signal.throwIfAborted();
        renderCatalogState(view, { status: 'success', data: found }, filter);
    } catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        renderCatalogState(view, toErrorState(error), filter);
        console.error(error);
    }
}
 