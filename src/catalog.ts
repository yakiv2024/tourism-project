import type { Destination } from './types/destination.js';
import { createCard } from './card.js';
 
export interface CatalogOptions {
    query?: string;
    favorites?: ReadonlySet<string>;
}
 
export function describeNoResults(query: string, categoryLabel: string | null): string {
    const where = categoryLabel === null ? 'серед усіх регіонів' : `у регіоні «${categoryLabel}»`;
    const trimmed = query.trim();
    return trimmed === ''
        ? `${where.charAt(0).toUpperCase()}${where.slice(1)} нічого не знайдено.`
        : `За запитом «${trimmed}» ${where} нічого не знайдено.`;
}
 
export function renderCatalog(
    list: HTMLElement,
    items: readonly Destination[],
    template: HTMLTemplateElement,
    options: CatalogOptions = {},
): number {
    const { query = '', favorites } = options;
    const cards = items.map((item, index) => createCard(item, template, { query, favorites, index, staggerIndex: index }));
    list.replaceChildren(...cards);
    return cards.length;
}
 