import type { FilterState } from './filter-state.js';
 
export interface CatalogQuery extends FilterState {
    page: number;
}
 
export const DEFAULT_QUERY: CatalogQuery = {
    query: '',
    category: 'all',
    sort: 'title-asc',
    page: 1,
};
 
export const PER_PAGE = 6;
 
export interface Page<T> {
    data: readonly T[];
    page: number;
    pages: number;
    total: number;
}
 