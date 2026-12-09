// точка входу сторінки додавання
import { destinations } from './data.js';
import { requireElement, todayIso } from './dom.js';
import { ADMIN_DEPENDENCIES, ADMIN_RULES } from './validators.js';
import { attachValidation } from './form-timing.js';
import { formDataToItem } from './form-data.js';
import { createCard } from './card.js';
const form = requireElement('#item-form');
const summary = requireElement('#item-form-summary');
const preview = requireElement('#preview');
const previewList = requireElement('#preview-list');
const previewJson = requireElement('#preview-json');
const status = requireElement('#form-status');
const template = requireElement('#card-template');
attachValidation(form, {
    rules: ADMIN_RULES,
    dependencies: ADMIN_DEPENDENCIES,
    getContext: () => ({ items: destinations, currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
        const item = formDataToItem(new FormData(form), { id: crypto.randomUUID() });
        const shown = {
            ...item,
            image: item.image ?? 'images/placeholder.svg',
            imageSmall: item.imageSmall ?? 'images/placeholder.svg',
        };
        previewList.replaceChildren(createCard(shown, template));
        previewJson.textContent = JSON.stringify(item, null, 2);
        preview.hidden = false;
        status.textContent = `Напрямок «${item.title}» показано в попередньому перегляді`;
    },
});
//# sourceMappingURL=admin-page.js.map