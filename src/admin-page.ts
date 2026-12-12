// точка входу сторінки додавання
import type { Destination } from './types/destination.js';
import { destinations } from './data.js';
import { requireElement, todayIso } from './dom.js';
import { ADMIN_DEPENDENCIES, ADMIN_GROUP_RULES, ADMIN_RULES } from './validators.js';
import { createFormRules, showFieldError } from './form-validation.js';
import { attachValidation } from './form-timing.js';
import { PARSE_ERROR_MESSAGE, formDataToItem } from './form-data.js';
import { createCard } from './card.js';
 
const PLACEHOLDER = 'images/placeholder.svg';
 
const form = requireElement('#item-form', HTMLFormElement);
const summary = requireElement('#item-form-summary', HTMLDivElement);
const preview = requireElement('#preview', HTMLElement);
const previewList = requireElement('#preview-list', HTMLUListElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const status = requireElement('#form-status', HTMLParagraphElement);
const template = requireElement('#card-template', HTMLTemplateElement);
 
attachValidation(form, {
    rules: createFormRules(ADMIN_RULES, ADMIN_GROUP_RULES, ADMIN_DEPENDENCIES),
    getContext: () => ({ items: destinations, currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
        const result = formDataToItem(new FormData(form), crypto.randomUUID());
        if (!result.ok) {
            showFieldError(form, result.field, PARSE_ERROR_MESSAGE);
            preview.hidden = true;
            status.textContent = 'Напрямок не додано: значення одного з полів не вдалося розібрати';
            return;
        }
        const item = result.item;
        const shown: Destination = {
            ...item,
            image: item.image ?? PLACEHOLDER,
            imageSmall: item.imageSmall ?? PLACEHOLDER,
        };
        previewList.replaceChildren(createCard(shown, template));
        previewJson.textContent = JSON.stringify(item, null, 2);
        preview.hidden = false;
        status.textContent = `Напрямок «${item.title}» показано в попередньому перегляді`;
    },
});
 