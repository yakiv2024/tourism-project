import type { Destination } from './types/destination.js';
import { createCard } from './card.js';
 
export interface CatalogOptions {
    query?: string;
    favorites?: ReadonlySet<string>;
    emptyMessage?: string;
    canReset?: boolean;
}
 
// порожній стан без класу catalog__item, щоб на нього не діяла підсітка картки
export function createEmptyState(message: string, withReset: boolean): HTMLLIElement {
    const item = document.createElement('li');
    item.className = 'catalog__empty';
    const text = document.createElement('p');
    text.className = 'catalog__empty-text';
    text.textContent = message;
    item.append(text);
    if (withReset) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button--secondary';
        button.dataset.action = 'reset-filters';
        button.textContent = 'Скинути фільтри';
        item.append(button);
    }
    return item;
}
 
// текст порожнього стану з умовами, за якими нічого не знайдено
export function describeNoResults(query: string, categoryLabel: string | null): string {
    const where = categoryLabel === null ? 'серед усіх регіонів' : `у регіоні «${categoryLabel}»`;
    const trimmed = query.trim();
    return trimmed === ''
        ? `${where.charAt(0).toUpperCase()}${where.slice(1)} нічого не знайдено.`
        : `За запитом «${trimmed}» ${where} нічого не знайдено.`;
}
 
// замінює вміст списку одним викликом replaceChildren і повертає кількість карток
export function renderCatalog(
    list: HTMLElement,
    items: readonly Destination[],
    template: HTMLTemplateElement,
    options: CatalogOptions = {},
): number {
    const { query = '', favorites, emptyMessage = 'Нічого не знайдено.', canReset = false } = options;
    if (items.length === 0) {
        list.replaceChildren(createEmptyState(emptyMessage, canReset));
        return 0;
    }
    const cards = items.map((item) => createCard(item, template, { query, favorites }));
    list.replaceChildren(...cards);
    return cards.length;
}
 