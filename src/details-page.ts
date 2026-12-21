import { requireElement } from './dom.js';
import { loadDetails } from './details-loader.js';
import { readDataSource, DETAILS_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { NotFoundError } from './errors.js';
import { readMockOptions } from './mock-service.js';
import { createService } from './create-service.js';
import { toErrorState } from './load-state.js';
import { retry } from './retry.js';
import { readItemId } from './form-values.js';
import { showNoticeFromUrl } from './notice.js';
import { renderDetailsState, setDetailsLoadingStatus } from './details-view.js';
import type { DetailsView } from './details-view.js';
 
const service = createService(
    readDataSource(new URL(window.location.href)),
    readMockOptions(window.location.search),
);
 
const view: DetailsView = {
    root: requireElement('#details-root', HTMLDivElement),
    template: requireElement('#details-template', HTMLTemplateElement),
    cardTemplate: requireElement('#card-template', HTMLTemplateElement),
    crumb: requireElement('.breadcrumbs__item[aria-current="page"]', HTMLLIElement),
    toc: requireElement('.toc', HTMLElement),
    review: requireElement('#review', HTMLElement),
    status: requireElement('#details-status', HTMLParagraphElement),
    onRetry: () => {
        showNoticeFromUrl(requireElement('#notice', HTMLParagraphElement));
void showPage();
    },
};
 
async function showPage(): Promise<void> {
    const id = readItemId(window.location.search);
    if (id === null) {
        renderDetailsState(view, { status: 'not-found' });
        return;
    }
    renderDetailsState(view, { status: 'loading' });
    const started = performance.now();
    try {
        const data = await retry(
            (attempt) => {
                setDetailsLoadingStatus(view, attempt, RETRY_ATTEMPTS);
                return loadDetails(service, id, AbortSignal.timeout(DETAILS_TIMEOUT_MS));
            },
            { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS },
        );
        renderDetailsState(view, { status: 'success', data });
        console.log(`Завантаження сторінки деталей: ${Math.round(performance.now() - started)} мс`);
    } catch (error) {
        if (error instanceof NotFoundError) {
            renderDetailsState(view, { status: 'not-found' });
        } else {
            renderDetailsState(view, toErrorState(error));
            console.error(error);
        }
    }
}
 
showNoticeFromUrl(requireElement('#notice', HTMLParagraphElement));
void showPage();
 