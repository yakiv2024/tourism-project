import type { CatalogQuery } from './types/catalog-query.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import { isCategoryFilter, isSortKey } from './guards.js';

const MAX_QUERY_LENGTH = 80;

export function parsePage(value: string | null): number {
    if (value === null || !/^\d+$/.test(value)) {
        return DEFAULT_QUERY.page;
    }
    const page = Number(value);
    return Number.isSafeInteger(page) && page >= 1 ? page : DEFAULT_QUERY.page;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
    const category = params.get('category') ?? '';
    const sort = params.get('sort') ?? '';
    return {
        query: (params.get('query') ?? params.get('q') ?? DEFAULT_QUERY.query).slice(
            0,
            MAX_QUERY_LENGTH,
        ),
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        page: parsePage(params.get('page')),
    };
}

export function writeCatalogQuery(query: CatalogQuery): string {
    const params = new URLSearchParams();
    if (query.query !== DEFAULT_QUERY.query) {
        params.set('query', query.query);
    }
    if (query.category !== DEFAULT_QUERY.category) {
        params.set('category', query.category);
    }
    if (query.sort !== DEFAULT_QUERY.sort) {
        params.set('sort', query.sort);
    }
    if (query.page !== DEFAULT_QUERY.page) {
        params.set('page', String(query.page));
    }
    return params.toString();
}

export function buildCatalogHref(path: string, query: CatalogQuery): string {
    const search = writeCatalogQuery(query);
    return search === '' ? path : `${path}?${search}`;
}
