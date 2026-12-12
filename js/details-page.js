// точка входу сторінки деталей
import { destinations } from './data.js';
import { requireElement } from './dom.js';
import { renderDetails } from './details.js';
import { lookupItem } from './collection.js';
import { readItemId } from './form-values.js';
const SITE_NAME = 'Світ Подорожей';
const root = requireElement('#details-root', HTMLDivElement);
const template = requireElement('#details-template', HTMLTemplateElement);
const crumb = requireElement('.breadcrumbs__item[aria-current="page"]', HTMLLIElement);
const toc = requireElement('.toc', HTMLElement);
const review = requireElement('#review', HTMLElement);
// id з адреси може бути будь-яким (string | null), тому пошук винесено в чисту функцію
const result = lookupItem(destinations, readItemId(window.location.search));
renderDetails(root, result, template);
switch (result.status) {
    case 'found':
        document.title = `${result.item.title} – ${SITE_NAME}`;
        crumb.textContent = result.item.title;
        break;
    case 'not-found':
        document.title = `Позицію не знайдено – ${SITE_NAME}`;
        crumb.textContent = 'Позицію не знайдено';
        toc.hidden = true;
        review.hidden = true;
        break;
    default: {
        const unreachable = result;
        throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
}
//# sourceMappingURL=details-page.js.map