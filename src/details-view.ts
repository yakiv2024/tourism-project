import type { DetailsData } from './details-loader.js';
import type { LoadState } from './load-state.js';
import { createFailure, createNotFound, renderDetails } from './details.js';
import { SITE_NAME, updatePageMeta } from './page-meta.js';
import { updateJsonLd } from './structured-data.js';
 
export type DetailsState =
    | Exclude<LoadState<DetailsData>, { status: 'empty' }>
    | { status: 'not-found' };
 
export interface DetailsView {
    root: HTMLElement;
    template: HTMLTemplateElement;
    cardTemplate: HTMLTemplateElement;
    crumb: HTMLElement;
    toc: HTMLElement;
    review: HTMLElement;
    status: HTMLElement;
    onRetry: () => void;
}
 
function showMessage(view: DetailsView, content: HTMLElement, title: string): void {
    view.root.replaceChildren(content);
    document.title = `${title} – ${SITE_NAME}`;
    view.crumb.textContent = title;
    view.toc.hidden = true;
    view.review.hidden = true;
}
 
export function setDetailsLoadingStatus(view: DetailsView, attempt: number, attempts: number): void {
    view.status.textContent = attempt > 1
        ? `Повторна спроба ${attempt} з ${attempts}…`
        : 'Завантаження…';
}
 
export function renderDetailsState(view: DetailsView, state: DetailsState): void {
    switch (state.status) {
        case 'loading':
            view.status.textContent = 'Завантаження…';
            view.root.setAttribute('aria-busy', 'true');
            return;
        case 'success':
            renderDetails(view.root, state.data, view.template, view.cardTemplate);
            updatePageMeta({
                title: `${state.data.item.title} – ${SITE_NAME}`,
                description: state.data.item.description,
                path: `details.html?id=${encodeURIComponent(state.data.item.id)}`,
                image: `images/og/${encodeURIComponent(state.data.item.id)}.jpg`,
                imageAlt: state.data.item.imageAlt,
            });
            updateJsonLd(state.data.item);
            view.crumb.textContent = state.data.item.title;
            view.toc.hidden = false;
            view.review.hidden = false;
            break;
        case 'not-found':
            showMessage(view, createNotFound(), 'Позицію не знайдено');
            break;
        case 'error':
            showMessage(
                view,
                createFailure(state.message, state.canRetry ? view.onRetry : undefined),
                'Помилка завантаження',
            );
            break;
        default: {
            const unreachable: never = state;
            throw new Error(`Невідомий стан ${JSON.stringify(unreachable)}`);
        }
    }
    view.status.textContent = '';
    view.root.removeAttribute('aria-busy');
}
 