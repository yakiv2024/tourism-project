import { requireElement } from './dom.js';
import { createFailure, createNotFound, renderDetails } from './details.js';
import { loadDetails } from './details-loader.js';
import { NotFoundError } from './errors.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { readItemId } from './form-values.js';
const SITE_NAME = 'Світ Подорожей';
const DETAILS_TIMEOUT_MS = 10000;
const root = requireElement('#details-root', HTMLDivElement);
const template = requireElement('#details-template', HTMLTemplateElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const crumb = requireElement('.breadcrumbs__item[aria-current="page"]', HTMLLIElement);
const toc = requireElement('.toc', HTMLElement);
const review = requireElement('#review', HTMLElement);
const status = requireElement('#details-status', HTMLParagraphElement);
const service = createMockService(readMockOptions(window.location.search));
function showNotFound() {
    root.replaceChildren(createNotFound());
    document.title = `Позицію не знайдено – ${SITE_NAME}`;
    crumb.textContent = 'Позицію не знайдено';
    toc.hidden = true;
    review.hidden = true;
}
function showFailure(error) {
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
    root.replaceChildren(createFailure(timedOut
        ? 'Сервіс відповідає занадто довго. Оновіть сторінку або поверніться до каталогу.'
        : 'Сервіс тимчасово недоступний. Оновіть сторінку або поверніться до каталогу.'));
    document.title = `Помилка завантаження – ${SITE_NAME}`;
    crumb.textContent = 'Помилка завантаження';
    toc.hidden = true;
    review.hidden = true;
}
async function showPage() {
    const id = readItemId(window.location.search);
    if (id === null) {
        showNotFound();
        return;
    }
    status.textContent = 'Завантаження…';
    root.setAttribute('aria-busy', 'true');
    const started = performance.now();
    try {
        const data = await loadDetails(service, id, AbortSignal.timeout(DETAILS_TIMEOUT_MS));
        renderDetails(root, data, template, cardTemplate);
        document.title = `${data.item.title} – ${SITE_NAME}`;
        crumb.textContent = data.item.title;
        console.log(`Завантаження сторінки деталей: ${Math.round(performance.now() - started)} мс`);
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound();
        }
        else {
            showFailure(error);
            console.error(error);
        }
    }
    finally {
        status.textContent = '';
        root.removeAttribute('aria-busy');
    }
}
void showPage();
//# sourceMappingURL=details-page.js.map