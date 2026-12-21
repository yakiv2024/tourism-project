import type { CatalogQuery } from './types/catalog-query.js';
import { requireElement, requireElements } from './dom.js';
import { readText } from './form-values.js';
import { readCatalogQuery } from './catalog-query.js';
 
export function readQueryFromForm(data: FormData): CatalogQuery {
    const params = new URLSearchParams({
        query: readText(data, 'query'),
        category: readText(data, 'category'),
        sort: readText(data, 'sort'),
    });
    return { ...readCatalogQuery(params), page: 1 };
}
 
export function fillFilterForm(form: HTMLFormElement, query: CatalogQuery): void {
    requireElement('[name="query"]', HTMLInputElement, form).value = query.query;
    requireElement('[name="sort"]', HTMLSelectElement, form).value = query.sort;
    for (const radio of requireElements('input[name="category"]', HTMLInputElement, form)) {
        radio.checked = radio.value === query.category;
    }
}
 