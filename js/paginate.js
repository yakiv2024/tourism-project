export function paginate(items, page, perPage) {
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
export function toPageEnvelope(page) {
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
//# sourceMappingURL=paginate.js.map