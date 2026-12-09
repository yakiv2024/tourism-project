// точка входу сторінки деталей
import { destinations } from './data.js';
import { requireElement } from './dom.js';
import { renderDetails } from './details.js';
import { lookupItem } from './collection.js';
const SITE_NAME = 'Світ Подорожей';
const root = requireElement('#details-root');
const template = requireElement('#details-template');
const crumb = requireElement('.breadcrumbs__item[aria-current="page"]');
const toc = requireElement('.toc');
const review = requireElement('#review');
// id з адреси може бути будь-яким, тому пошук винесено в чисту функцію
const id = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(destinations, id);
const item = result.status === 'found' ? result.item : null;
renderDetails(root, item, template);
if (result.status === 'found') {
    document.title = `${result.item.title} – ${SITE_NAME}`;
    crumb.textContent = result.item.title;
}
else {
    document.title = `Позицію не знайдено – ${SITE_NAME}`;
    crumb.textContent = 'Позицію не знайдено';
    toc.hidden = true;
    review.hidden = true;
}
//# sourceMappingURL=details-page.js.map