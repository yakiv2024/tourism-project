import type { Destination } from './types/destination.js';
import {
    buildDetailsUrl,
    formatAvailability,
    formatCategory,
    formatDate,
    formatMonth,
    formatPrice,
} from './format.js';
import { requireElement } from './dom.js';
import {
    CARD_IMAGE_HEIGHT,
    CARD_IMAGE_WIDTH,
    CARD_SIZES,
    buildSrcset,
    hasResponsiveImages,
} from './image-sources.js';
import { createHighlightedText } from './highlight.js';
 
export interface CardOptions {
    query?: string;
    favorites?: ReadonlySet<string>;
    withActions?: boolean;
}
 
export function createCard(
    item: Destination,
    template: HTMLTemplateElement,
    options: CardOptions = {},
): HTMLLIElement {
    const { query = '', favorites = new Set<string>(), withActions = true } = options;
    const fragment = document.importNode(template.content, true);
    const listItem = requireElement('.catalog__item', HTMLLIElement, fragment);
    const card = requireElement('.card', HTMLElement, listItem);
    const descriptionId = `description-${item.id}`;
 
    card.dataset.id = item.id;
    card.dataset.inStock = String(item.inStock);
    card.dataset.category = item.category;
    card.dataset.title = item.title;
 
    const link = requireElement('.card__title-link', HTMLAnchorElement, card);
    link.replaceChildren(...createHighlightedText(item.title, query));
    link.href = buildDetailsUrl(item.id, document.baseURI);
 
    const image = requireElement('.card__image', HTMLImageElement, card);
    if (hasResponsiveImages(item.id, item.image)) {
        image.srcset = buildSrcset(item.id);
        image.sizes = CARD_SIZES;
        image.width = CARD_IMAGE_WIDTH;
        image.height = CARD_IMAGE_HEIGHT;
    }
    image.loading = 'lazy';
    image.src = hasResponsiveImages(item.id, item.image) ? item.image : item.imageSmall;
    image.alt = item.imageAlt;
 
    const description = requireElement('.card__description', HTMLParagraphElement, card);
    description.id = descriptionId;
    description.textContent = item.description;
 
    requireElement('.card__region', HTMLSpanElement, card).textContent = formatCategory(item.category);
    requireElement('.card__season', HTMLSpanElement, card).textContent = formatMonth(item.bestMonth);
    requireElement('.card__status', HTMLSpanElement, card).textContent = formatAvailability(item.inStock);
 
    const price = requireElement('.card__price', HTMLDataElement, card);
    price.value = String(item.price);
    price.textContent = formatPrice(item.price);
 
    const date = requireElement('.card__date time', HTMLTimeElement, card);
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
 
    const favorite = requireElement('[data-action="favorite"]', HTMLButtonElement, card);
    favorite.setAttribute('aria-pressed', String(favorites.has(item.id)));
    favorite.setAttribute('aria-label', `У вибране: ${item.title}`);
 
    const toggle = requireElement('[data-action="toggle-description"]', HTMLButtonElement, card);
    toggle.setAttribute('aria-controls', descriptionId);
    toggle.setAttribute('aria-label', `Показати опис: ${item.title}`);
 
    if (!withActions) {
        requireElement('.card__actions', HTMLParagraphElement, card).remove();
    }
 
    return listItem;
}
 