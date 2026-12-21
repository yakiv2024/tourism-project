import type { SortKey } from './types/filter-state.js';
import type { CatalogQuery } from './types/catalog-query.js';
import { PER_PAGE } from './types/catalog-query.js';
import { normalize } from './collection.js';
 
export const SORT_PARAMS = {
    'title-asc': 'title',
    'price-asc': 'price',
    'price-desc': '-price',
    'date-desc': '-addedAt',
} satisfies Record<SortKey, string>;
 
export function buildWhere(query: CatalogQuery): string | null {
    const conditions: Record<string, unknown> = {};
    if (query.category !== 'all') {
        conditions['category'] = { eq: query.category };
    }
    const needle = normalize(query.query);
    if (needle !== '') {
        conditions['or'] = [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ];
    }
    return Object.keys(conditions).length === 0 ? null : JSON.stringify(conditions);
}
 
export function buildCatalogParams(query: CatalogQuery): Record<string, string> {
    const params: Record<string, string> = {
        _sort: SORT_PARAMS[query.sort],
        _page: String(query.page),
        _per_page: String(PER_PAGE),
    };
    const where = buildWhere(query);
    if (where !== null) {
        params['_where'] = where;
    }
    return params;
}
 