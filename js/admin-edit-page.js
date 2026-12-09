// точка входу сторінки редагування: форма заповнюється за ?id=
import { destinations } from './data.js';
import { createNotFoundMessage, requireElement, todayIso } from './dom.js';
import { ADMIN_DEPENDENCIES, ADMIN_RULES } from './validators.js';
import { attachValidation } from './form-timing.js';
import { fillForm, formDataToItem } from './form-data.js';
const form = requireElement('#edit-form');
const summary = requireElement('#item-form-summary');
const intro = requireElement('.admin-edit__intro');
const crumb = requireElement('.breadcrumbs__item[aria-current="page"]');
const status = requireElement('#form-status');
const previewJson = requireElement('#preview-json');
const preview = requireElement('#preview');
const id = new URLSearchParams(window.location.search).get('id');
const item = destinations.find((destination) => destination.id === id) ?? null;
if (item === null) {
    form.replaceWith(createNotFoundMessage('Напрямку з такою адресою немає в каталозі. Оберіть напрямок у таблиці адміністрування.', 'admin.html', 'Повернутися до адміністрування'));
    intro.textContent = 'Немає даних для редагування.';
    crumb.textContent = 'Позицію не знайдено';
    document.title = 'Позицію не знайдено – Світ Подорожей';
}
else {
    fillForm(form, item, document.baseURI);
    intro.textContent = `Зміна даних напрямку ${item.title}.`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = `Редагування: ${item.title} – Світ Подорожей`;
    attachValidation(form, {
        rules: ADMIN_RULES,
        dependencies: ADMIN_DEPENDENCIES,
        getContext: () => ({ items: destinations, currentId: item.id, today: todayIso() }),
        summary,
        onSuccess: () => {
            const updated = formDataToItem(new FormData(form), { id: item.id });
            previewJson.textContent = JSON.stringify(updated, null, 2);
            preview.hidden = false;
            status.textContent = `Зміни напрямку «${updated.title}» перевірено`;
        },
        // «Скасувати зміни» повертає дані напрямку, а не порожню форму
        onReset: () => fillForm(form, item, document.baseURI),
    });
}
//# sourceMappingURL=admin-edit-page.js.map