import { createCard } from './card.js';
export function describeNoResults(query, categoryLabel) {
    const where = categoryLabel === null ? 'серед усіх регіонів' : `у регіоні «${categoryLabel}»`;
    const trimmed = query.trim();
    return trimmed === ''
        ? `${where.charAt(0).toUpperCase()}${where.slice(1)} нічого не знайдено.`
        : `За запитом «${trimmed}» ${where} нічого не знайдено.`;
}
export function renderCatalog(list, items, template, options = {}) {
    const { query = '', favorites, plan } = options;
    const cards = items.map((item, index) => createCard(item, template, { query, favorites, plan, index, staggerIndex: index }));
    list.replaceChildren(...cards);
    return cards.length;
}
//# sourceMappingURL=catalog.js.map