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
import { createHighlightedText } from './highlight.js';
 
export interface CardOptions {
    query?: string;
    favorites?: ReadonlySet<string>;
}
 
// Створює елемент картки з об'єкта даних за шаблоном.
// Дані виводяться лише через textContent, атрибути й властивості, рядок ніколи не розбирається як розмітка.
// Шаблон клонується через importNode: результат має тип DocumentFragment, а не загальний Node.
// Функція нікуди не вставляє картку: це вирішує код, що її викликав.
export function createCard(
    item: Destination,
    template: HTMLTemplateElement,
    options: CardOptions = {},
): HTMLLIElement {
    const { query = '', favorites = new Set<string>() } = options;
    const fragment = document.importNode(template.content, true);
    const listItem = requireElement('.catalog__item', HTMLLIElement, fragment);
    const card = requireElement('.card', HTMLElement, listItem);
    const descriptionId = `description-${item.id}`;
 
    card.dataset.id = item.id;
    card.dataset.inStock = String(item.inStock);
    card.dataset.category = item.category;
 
    const link = requireElement('.card__title-link', HTMLAnchorElement, card);
    link.replaceChildren(...createHighlightedText(item.title, query));
    link.href = buildDetailsUrl(item.id, document.baseURI);
 
    const image = requireElement('.card__image', HTMLImageElement, card);
    image.src = item.imageSmall;
    image.srcset = `${item.imageSmall} 320w, ${item.image} 800w`;
    image.sizes = '(max-width: 600px) 320px, 800px';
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
 
    const toggle = requireElement('[data-action="toggle-description"]', HTMLButtonElement, card);
    toggle.setAttribute('aria-controls', descriptionId);
 
    return listItem;
}
 