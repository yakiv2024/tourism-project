import type { Page } from './types/catalog-query.js';
 
export function paginate<T>(items: readonly T[], page: number, perPage: number): Page<T> {
    const pages = Math.max(1, Math.ceil(items.length / perPage));
    const current = Math.min(Math.max(1, page), pages);
    const start = (current - 1) * perPage;
    return {
        data: items.slice(start, start + perPage),
        page: current,
        pages,
        total: items.length,
    };
}
 
export interface PageEnvelope<T> {
    first: number;
    prev: number | null;
    next: number | null;
    last: number;
    pages: number;
    items: number;
    data: readonly T[];
}
 
export function toPageEnvelope<T>(page: Page<T>): PageEnvelope<T> {
    return {
        first: 1,
        prev: page.page > 1 ? page.page - 1 : null,
        next: page.page < page.pages ? page.page + 1 : null,
        last: page.pages,
        pages: page.pages,
        items: page.total,
        data: page.data,
    };
}
 