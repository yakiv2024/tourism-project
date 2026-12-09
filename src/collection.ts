// Чисті функції обробки колекції: не звертаються до DOM і не змінюють аргументів.
import type { Destination, Region } from './types/destination.js';
import { REGIONS } from './types/destination.js';
import type { Comparator, FilterState, SortKey } from './types/filter-state.js';
 
const LOCALE = 'uk-UA';
 
// Колатор створюється один раз, бо порівняння викликається багато разів.
const collator = new Intl.Collator(LOCALE);
 
export function normalize(text: string): string {
    return text.trim().toLocaleLowerCase(LOCALE);
}
 
// Шукає в назві та описі, запит уже нормалізований.
function matchesNeedle(item: Destination, needle: string): boolean {
    return normalize(item.title).includes(needle)
        || normalize(item.description).includes(needle);
}
 
export function matchesQuery(item: Destination, query: string): boolean {
    return matchesNeedle(item, normalize(query));
}
 
export function filterByQuery(
    items: readonly Destination[],
    query: string,
): readonly Destination[] {
    const needle = normalize(query);
    if (needle === '') {
        return items.slice();
    }
    return items.filter((item) => matchesNeedle(item, needle));
}
 
// 'all' означає всі регіони.
export function filterByCategory(
    items: readonly Destination[],
    category: Region | 'all',
): readonly Destination[] {
    if (category === 'all') {
        return items.slice();
    }
    return items.filter((item) => item.category === category);
}
 
export function compareByTitle(a: Destination, b: Destination): number {
    return collator.compare(a.title, b.title);
}
 
export function compareByPriceAsc(a: Destination, b: Destination): number {
    return a.price - b.price;
}
 
export function compareByPriceDesc(a: Destination, b: Destination): number {
    return compareByPriceAsc(b, a);
}
 
// Дати РРРР-ММ-ДД порівнюються як рядки, нові спочатку.
export function compareByDateDesc(a: Destination, b: Destination): number {
    return b.addedAt.localeCompare(a.addedAt);
}
 
// satisfies перевіряє, що для кожного ключа сортування є функція порівняння,
// і водночас зберігає точні типи значень.
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': compareByPriceDesc,
    'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<Destination>>;
 
// Ключ має тип SortKey, тому невідомого значення сюди передати не можна:
// перевірка рядка з форми лишається на межі програми, у модулі фільтрів.
export function getComparator(sortKey: SortKey): Comparator<Destination> {
    return COMPARATORS[sortKey];
}
 
// Спершу відкидаємо зайве, потім сортуємо менший масив.
export function applyFilters(
    items: readonly Destination[],
    state: FilterState,
): readonly Destination[] {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
 
export interface CatalogStats {
    count: number;
    average: number | null;
    min: number | null;
    max: number | null;
    inStock: number;
}
 
// Кількість, середній, мінімальний і максимальний бюджет за один прохід.
export function calculateStats(items: readonly Destination[]): CatalogStats {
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
function createEmptyCounts(): Record<Region, number> {
    return { europe: 0, asia: 0, 'north-america': 0, africa: 0 };
}
 
// Кількість напрямків у кожному регіоні, регіони без напрямків мають 0.
export function countByCategory(items: readonly Destination[]): Record<Region, number> {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
 
// Узагальнений пошук за ідентифікатором: працює з будь-яким типом, що має id.
export function findById<T extends { id: string }>(
    items: readonly T[],
    id: string,
): T | undefined {
    return items.find((item) => item.id === id);
}
 
// Розрізнюване об'єднання: у гілці 'not-found' поля item немає,
// тому звернутися до нього помилково неможливо.
export type LookupResult =
    | { status: 'found'; item: Destination }
    | { status: 'not-found'; id: string | null };
 
export function lookupItem(
    items: readonly Destination[],
    id: string | null,
): LookupResult {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
 
// Перелік регіонів для модулів, що лишилися на JavaScript.
export const CATEGORY_VALUES: readonly Region[] = REGIONS;
 