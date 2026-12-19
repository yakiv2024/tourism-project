import { REGIONS } from './types/destination.js';
const LOCALE = 'uk-UA';
const collator = new Intl.Collator(LOCALE);
export function normalize(text) {
    return text.trim().toLocaleLowerCase(LOCALE);
}
function matchesNeedle(item, needle) {
    return normalize(item.title).includes(needle)
        || normalize(item.description).includes(needle);
}
export function matchesQuery(item, query) {
    return matchesNeedle(item, normalize(query));
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return items.slice();
    }
    return items.filter((item) => matchesNeedle(item, needle));
}
export function filterByCategory(items, category) {
    if (category === 'all') {
        return items.slice();
    }
    return items.filter((item) => item.category === category);
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByPriceAsc(a, b) {
    return a.price - b.price;
}
export function compareByPriceDesc(a, b) {
    return compareByPriceAsc(b, a);
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': compareByPriceDesc,
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
export function applyCategoryAndSort(items, state) {
    return filterByCategory(items, state.category).toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, inStock: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.price,
        min: Math.min(result.min, item.price),
        max: Math.max(result.max, item.price),
        inStock: result.inStock + (item.inStock ? 1 : 0),
    }), initial);
    const empty = acc.count === 0;
    return {
        count: acc.count,
        average: empty ? null : acc.total / acc.count,
        min: empty ? null : acc.min,
        max: empty ? null : acc.max,
        inStock: acc.inStock,
    };
}
function createEmptyCounts() {
    return { europe: 0, asia: 0, 'north-america': 0, africa: 0 };
}
export function countByCategory(items) {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
export const CATEGORY_VALUES = REGIONS;
//# sourceMappingURL=collection.js.map