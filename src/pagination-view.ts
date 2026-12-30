import type { CatalogQuery } from './types/catalog-query.js';
import { buildCatalogHref } from './catalog-query.js';
 
function createLink(
    path: string,
    query: CatalogQuery,
    page: number,
    text: string,
    label: string,
): HTMLLIElement {
    const item = document.createElement('li');
    item.className = 'pagination__item';
    const link = document.createElement('a');
    link.className = 'pagination__link';
    link.href = buildCatalogHref(path, { ...query, page });
    link.textContent = text;
    link.setAttribute('aria-label', label);
    item.append(link);
    return item;
}
 
function createCurrent(page: number): HTMLLIElement {
    const item = document.createElement('li');
    item.className = 'pagination__item';
    const current = document.createElement('span');
    current.className = 'pagination__link pagination__link--current';
    current.textContent = String(page);
    current.setAttribute('aria-current', 'page');
    current.setAttribute('aria-label', `Сторінка ${page}, поточна`);
    item.append(current);
    return item;
}
 
export function renderPagination(
    nav: HTMLElement,
    query: CatalogQuery,
    pages: number,
    path: string,
): void {
    if (pages <= 1) {
        nav.hidden = true;
        nav.replaceChildren();
        return;
    }
    const list = document.createElement('ul');
    list.className = 'pagination__list';
    if (query.page > 1) {
        list.append(createLink(path, query, query.page - 1, 'Назад', 'Назад, попередня сторінка'));
    }
    for (let page = 1; page <= pages; page += 1) {
        list.append(
            page === query.page
                ? createCurrent(page)
                : createLink(path, query, page, String(page), `Сторінка ${page}`),
        );
    }
    if (query.page < pages) {
        list.append(createLink(path, query, query.page + 1, 'Далі', 'Далі, наступна сторінка'));
    }
    nav.replaceChildren(list);
    nav.hidden = false;
}
 