import type { CatalogView } from '../src/catalog-view.js';

export const CARD_TEMPLATE = `
<li class="catalog__item">
    <article class="card">
        <h2 class="card__title"><a href="details.html" class="card__title-link"></a></h2>
        <p class="card__media"><img class="card__image" src="images/placeholder.svg" alt=""></p>
        <p class="card__description" hidden></p>
        <p class="card__tags">
            <span class="card__region"></span>
            <span class="card__season"></span>
            <span class="card__status"></span>
        </p>
        <p class="card__budget"><data class="card__price" value="0"></data></p>
        <p class="card__actions">
            <button type="button" data-action="favorite" aria-pressed="false">У вибране</button>
            <button type="button" data-action="plan" aria-pressed="false">У план</button>
            <button type="button" data-action="toggle-description" aria-expanded="false">Опис</button>
        </p>
        <p class="card__date"><time datetime="2026-01-01"></time></p>
    </article>
</li>
`;

export function createTemplate(html: string): HTMLTemplateElement {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template;
}

export function createCardTemplate(): HTMLTemplateElement {
    return createTemplate(CARD_TEMPLATE);
}

export function createCatalogView(): CatalogView {
    return {
        list: document.createElement('ul'),
        template: createCardTemplate(),
        status: document.createElement('p'),
        statsList: document.createElement('dl'),
        favorites: new Set<string>(),
        plan: [],
        empty: document.createElement('div'),
        emptyText: document.createElement('p'),
        error: document.createElement('div'),
        errorText: document.createElement('p'),
        retryButton: document.createElement('button'),
        pagination: document.createElement('nav'),
        path: 'index.html',
    };
}
