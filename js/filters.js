import { SORT_KEYS } from './collection.js';
// ключі збігаються з атрибутами name полів форми фільтрів
export const DEFAULT_STATE = { query: '', category: 'all', sort: 'title-asc' };
export const CATEGORIES = ['europe', 'asia', 'north-america', 'africa'];
// значення з форми чи адреси перевіряємо на допустимість
export function normalizeState(raw) {
    const category = String(raw.category ?? DEFAULT_STATE.category);
    const sort = String(raw.sort ?? DEFAULT_STATE.sort);
    return {
        query: String(raw.query ?? DEFAULT_STATE.query).slice(0, 80),
        category: category === 'all' || CATEGORIES.includes(category) ? category : DEFAULT_STATE.category,
        sort: SORT_KEYS.includes(sort) ? sort : DEFAULT_STATE.sort,
    };
}
export function readFilterState(form) {
    const data = new FormData(form);
    return normalizeState({
        query: data.get('query'),
        category: data.get('category'),
        sort: data.get('sort'),
    });
}
// додаткове завдання: стан у параметрах адреси
export function readStateFromUrl(search) {
    const params = new URLSearchParams(search);
    return normalizeState({
        query: params.get('query') ?? undefined,
        category: params.get('category') ?? undefined,
        sort: params.get('sort') ?? undefined,
    });
}
export function buildStateUrl(state, href) {
    const url = new URL(href);
    for (const [key, value] of Object.entries(state)) {
        if (value === DEFAULT_STATE[key]) {
            url.searchParams.delete(key);
        }
        else {
            url.searchParams.set(key, value);
        }
    }
    return url.href;
}
// виставляє поля форми за станом, наприклад після відкриття посилання з параметрами
export function writeStateToForm(form, state) {
    form.elements.query.value = state.query;
    form.elements.sort.value = state.sort;
    for (const radio of form.querySelectorAll('input[name="category"]')) {
        radio.checked = radio.value === state.category;
    }
}
//# sourceMappingURL=filters.js.map