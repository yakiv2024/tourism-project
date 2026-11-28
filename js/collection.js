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
 