import { createFailure, createNotFound, renderDetails } from './details.js';
const SITE_NAME = 'Світ Подорожей';
function showMessage(view, content, title) {
    view.root.replaceChildren(content);
    document.title = `${title} – ${SITE_NAME}`;
    view.crumb.textContent = title;
    view.toc.hidden = true;
    view.review.hidden = true;
}
export function setDetailsLoadingStatus(view, attempt, attempts) {
    view.status.textContent = attempt > 1
        ? `Повторна спроба ${attempt} з ${attempts}…`
        : 'Завантаження…';
}
export function renderDetailsState(view, state) {
    switch (state.status) {
        case 'loading':
            view.status.textContent = 'Завантаження…';
            view.root.setAttribute('aria-busy', 'true');
            return;
        case 'success':
            renderDetails(view.root, state.data, view.template, view.cardTemplate);
            document.title = `${state.data.item.title} – ${SITE_NAME}`;
            view.crumb.textContent = state.data.item.title;
            view.toc.hidden = false;
            view.review.hidden = false;
            break;
        case 'not-found':
            showMessage(view, createNotFound(), 'Позицію не знайдено');
            break;
        case 'error':
            showMessage(view, createFailure(state.message, state.canRetry ? view.onRetry : undefined), 'Помилка завантаження');
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан ${JSON.stringify(unreachable)}`);
        }
    }
    view.status.textContent = '';
    view.root.removeAttribute('aria-busy');
}
//# sourceMappingURL=details-view.js.map