const LOCALE = 'uk-UA';
// колатор створюється один раз, бо порівняння викликається багато разів
const collator = new Intl.Collator(LOCALE);
export function normalize(text) {
    return String(text).trim().toLocaleLowerCase(LOCALE);
}
// шукає в назві та описі, запит уже нормалізований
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
// 'all' означає всі регіони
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
// дати РРРР-ММ-ДД порівнюються як рядки, нові спочатку
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': compareByPriceDesc,
    'date-desc': compareByDateDesc,
};
export const SORT_KEYS = Object.keys(COMPARATORS);
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
// спершу відкидаємо зайве, потім сортуємо менший масив
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
// кількість, середній, мінімальний і максимальний бюджет за один прохід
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
// кількість напрямків у кожному регіоні, регіони без напрямків мають 0
export function countByCategory(items, categories) {
    const initial = Object.fromEntries(categories.map((category) => [category, 0]));
    return items.reduce((result, item) => ({
        ...result,
        [item.category]: (result[item.category] ?? 0) + 1,
    }), initial);
}
//# sourceMappingURL=collection.js.map