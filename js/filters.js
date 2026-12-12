import { DEFAULT_STATE } from './types/filter-state.js';
import { requireElement, requireElements } from './dom.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { readText } from './form-values.js';
export { DEFAULT_STATE };
// невідоме значення категорії чи сортування замінюється значенням зі стану за замовчуванням
export function normalizeState(raw) {
    return {
        query: raw.query.slice(0, 80),
        category: isCategoryFilter(raw.category) ? raw.category : DEFAULT_STATE.category,
        sort: isSortKey(raw.sort) ? raw.sort : DEFAULT_STATE.sort,
    };
}
// функція отримує FormData, а не форму, тому перевіряється й поза браузером
export function readFilterState(data) {
    return normalizeState({
        query: readText(data, 'query'),
        category: readText(data, 'category'),
        sort: readText(data, 'sort'),
    });
}
// додаткове завдання: стан у параметрах адреси
export function readStateFromUrl(search) {
    const params = new URLSearchParams(search);
    return normalizeState({
        query: params.get('query') ?? DEFAULT_STATE.query,
        category: params.get('category') ?? DEFAULT_STATE.category,
        sort: params.get('sort') ?? DEFAULT_STATE.sort,
    });
}
// значення за замовчуванням в адресу не потрапляє
function setParam(url, key, value) {
    if (value === DEFAULT_STATE[key]) {
        url.searchParams.delete(key);
    }
    else {
        url.searchParams.set(key, value);
    }
}
export function buildStateUrl(state, href) {
    const url = new URL(href);
    setParam(url, 'query', state.query);
    setParam(url, 'category', state.category);
    setParam(url, 'sort', state.sort);
    return url.href;
}
// виставляє поля форми за станом, наприклад після відкриття посилання з параметрами
export function writeStateToForm(form, state) {
    requireElement('[name="query"]', HTMLInputElement, form).value = state.query;
    requireElement('[name="sort"]', HTMLSelectElement, form).value = state.sort;
    for (const radio of requireElements('input[name="category"]', HTMLInputElement, form)) {
        radio.checked = radio.value === state.category;
    }
}
//# sourceMappingURL=filters.js.map