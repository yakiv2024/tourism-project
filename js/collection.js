import { REGIONS } from './types/destination.js';
const LOCALE = 'uk-UA';
// Колатор створюється один раз, бо порівняння викликається багато разів.
const collator = new Intl.Collator(LOCALE);
export function normalize(text) {
    return text.trim().toLocaleLowerCase(LOCALE);
}
// Шукає в назві та описі, запит уже нормалізований.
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
// 'all' означає всі регіони.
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
// Дати РРРР-ММ-ДД порівнюються як рядки, нові спочатку.
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
// satisfies перевіряє, що для кожного ключа сортування є функція порівняння,
// і водночас зберігає точні типи значень.
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': compareByPriceDesc,
    'date-desc': compareByDateDesc,
};
// Ключ має тип SortKey, тому невідомого значення сюди передати не можна:
// перевірка рядка з форми лишається на межі програми, у модулі фільтрів.
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
// Спершу відкидаємо зайве, потім сортуємо менший масив.
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
// Кількість, середній, мінімальний і максимальний бюджет за один прохід.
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
// Об'єкт нулів згадує кожен регіон, тому новий регіон у REGIONS
// одразу стає помилкою компіляції саме тут.
function createEmptyCounts() {
    return { europe: 0, asia: 0, 'north-america': 0, africa: 0 };
}
// Кількість напрямків у кожному регіоні, регіони без напрямків мають 0.
export function countByCategory(items) {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
// Узагальнений пошук за ідентифікатором: працює з будь-яким типом, що має id.
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
// Перелік регіонів для модулів, що лишилися на JavaScript.
export const CATEGORY_VALUES = REGIONS;
//# sourceMappingURL=collection.js.map