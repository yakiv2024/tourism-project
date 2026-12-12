// точка входу сторінки редагування: форма заповнюється за ?id=
import { destinations } from './data.js';
import { createNotFoundMessage, requireElement, todayIso } from './dom.js';
import { lookupItem } from './collection.js';
import { ADMIN_DEPENDENCIES, ADMIN_GROUP_RULES, ADMIN_RULES } from './validators.js';
import { createFormRules, showFieldError } from './form-validation.js';
import { attachValidation } from './form-timing.js';
import { PARSE_ERROR_MESSAGE, fillForm, formDataToItem } from './form-data.js';
import { readItemId } from './form-values.js';
const form = requireElement('#edit-form', HTMLFormElement);
const summary = requireElement('#item-form-summary', HTMLDivElement);
const intro = requireElement('.admin-edit__intro', HTMLParagraphElement);
const crumb = requireElement('.breadcrumbs__item[aria-current="page"]', HTMLLIElement);
const status = requireElement('#form-status', HTMLParagraphElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const preview = requireElement('#preview', HTMLElement);
const result = lookupItem(destinations, readItemId(window.location.search));
if (result.status === 'not-found') {
    form.replaceWith(createNotFoundMessage('Напрямку з такою адресою немає в каталозі. Оберіть напрямок у таблиці адміністрування.', 'admin.html', 'Повернутися до адміністрування'));
    intro.textContent = 'Немає даних для редагування.';
    crumb.textContent = 'Позицію не знайдено';
    document.title = 'Позицію не знайдено – Світ Подорожей';
}
else {
    const item = result.item;
    fillForm(form, item, document.baseURI);
    intro.textContent = `Зміна даних напрямку ${item.title}.`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = `Редагування: ${item.title} – Світ Подорожей`;
    attachValidation(form, {
        rules: createFormRules(ADMIN_RULES, ADMIN_GROUP_RULES, ADMIN_DEPENDENCIES),
        getContext: () => ({ items: destinations, currentId: item.id, today: todayIso() }),
        summary,
        onSuccess: () => {
            const parsed = formDataToItem(new FormData(form), item.id);
            if (!parsed.ok) {
                showFieldError(form, parsed.field, PARSE_ERROR_MESSAGE);
                preview.hidden = true;
                status.textContent = 'Зміни не прийнято: значення одного з полів не вдалося розібрати';
                return;
            }
            previewJson.textContent = JSON.stringify(parsed.item, null, 2);
            preview.hidden = false;
            status.textContent = `Зміни напрямку «${parsed.item.title}» перевірено`;
        },
        // «Скасувати зміни» повертає дані напрямку, а не порожню форму
        onReset: () => fillForm(form, item, document.baseURI),
    });
}
//# sourceMappingURL=admin-edit-page.js.map